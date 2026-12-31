import assert from 'node:assert/strict';
import test from 'node:test';
import { CashStore, CashStoreError, hashPasswordScrypt, verifyPasswordScrypt } from './cashStore.ts';
import { makeSkinKey, upsertPurchase, upsertRequest } from '../src/game/cashCatalog.ts';

test('scrypt password hashing and verification work with constant-time compare', () => {
  const hash = hashPasswordScrypt('S3cureAdmin!99');
  assert.ok(hash.startsWith('scrypt$'));
  assert.equal(verifyPasswordScrypt('S3cureAdmin!99', hash), true);
  assert.equal(verifyPasswordScrypt('wrong-password', hash), false);
  assert.equal(verifyPasswordScrypt('S3cureAdmin!99', 'plaintext'), false);
});

test('admin setup is blocked without matching ADMIN_SETUP_KEY, locks once claimed, and env credentials override it', () => {
  const store = new CashStore({ disableDisk: true });
  assert.equal(store.getAdminAuthStatus({}).configured, false);
  assert.equal(store.getAdminAuthStatus({}).setupKeyRequired, false);

  // Public visitors cannot claim admin when ADMIN_SETUP_KEY is unset
  assert.throws(
    () => store.claimInitialAdmin('stranger', 'StrongPass123!', {}),
    (err) => err instanceof CashStoreError && err.statusCode === 403
  );

  const setupEnv = { ADMIN_SETUP_KEY: 'OwnerOnlySetupSecret#99' };
  assert.equal(store.getAdminAuthStatus(setupEnv).setupKeyRequired, true);

  // Wrong setup key is rejected
  assert.throws(
    () => store.claimInitialAdmin('stranger', 'StrongPass123!', setupEnv, 'wrong-key'),
    (err) => err instanceof CashStoreError && err.statusCode === 403
  );

  // Valid setup key claims admin once and permanently locks further setup
  const claimed = store.claimInitialAdmin('boss_admin', 'StrongPass123!', setupEnv, 'OwnerOnlySetupSecret#99');
  assert.equal(claimed.username, 'boss_admin');
  assert.equal(store.getAdminAuthStatus(setupEnv).configured, true);
  assert.equal(store.getAdminAuthStatus(setupEnv).envManaged, false);
  assert.equal(store.getAdminAuthStatus(setupEnv).setupKeyRequired, false);

  assert.throws(
    () => store.claimInitialAdmin('attacker', 'AnotherPass123!', setupEnv, 'OwnerOnlySetupSecret#99'),
    (err) => err instanceof CashStoreError && err.statusCode === 409
  );

  assert.equal(store.verifyAdminCredentials('boss_admin', 'StrongPass123!', {}).ok, true);
  assert.equal(store.verifyAdminCredentials('boss_admin', 'BadPass!', {}).ok, false);

  const envCfg = {
    ADMIN_USER: 'env_admin',
    ADMIN_PASSWORD_HASH: hashPasswordScrypt('EnvSecret#2026'),
  };
  assert.equal(store.getAdminAuthStatus(envCfg).envManaged, true);
  assert.equal(store.verifyAdminCredentials('boss_admin', 'StrongPass123!', envCfg).ok, false);
  assert.equal(store.verifyAdminCredentials('env_admin', 'EnvSecret#2026', envCfg).ok, true);
});

test('top-up request approval credits server-authoritative coupons and blocks double approval', () => {
  const store = new CashStore({ disableDisk: true });
  const { request } = store.createTopUpRequest({
    playerId: 'player_alpha1',
    playerLabel: 'Alpha',
    packId: 'pack_300',
    paymentRef: 'TXN-001',
  });
  assert.equal(request.status, 'pending');
  assert.equal(request.totalCoupons, 340);

  const approved = store.decideRequest({
    requestId: request.id,
    decision: 'approve',
    adminUser: 'admin',
    note: 'Slip OK',
  });
  assert.equal(approved.request.status, 'approved');
  assert.equal(approved.wallet.couponBalance, 340);

  assert.throws(
    () => store.decideRequest({ requestId: request.id, decision: 'approve', adminUser: 'admin' }),
    (err) => err instanceof CashStoreError && err.statusCode === 409
  );
});

test('skin purchase deducts balance, unlocks ownership, and refunds restore balance and lock skin', () => {
  const store = new CashStore({ disableDisk: true });
  const { request } = store.createTopUpRequest({
    playerId: 'player_beta2',
    playerLabel: 'Beta',
    packId: 'pack_600',
    paymentRef: 'TXN-002',
  });
  store.decideRequest({ requestId: request.id, decision: 'approve', adminUser: 'admin' });

  const bought = store.purchaseSkin({
    playerId: 'player_beta2',
    playerLabel: 'Beta',
    heroId: 'blade',
    skinId: 'crimson_ronin',
  });
  assert.equal(bought.purchase.price, 490);
  assert.equal(bought.wallet.couponBalance, 230); // 720 - 490
  assert.ok(bought.wallet.ownedSkins.includes(makeSkinKey('blade', 'crimson_ronin')));

  // Refund skin purchase
  const refunded = store.refund({
    purchaseId: bought.purchase.id,
    adminUser: 'admin',
    note: 'Customer requested refund',
  });
  assert.equal(refunded.purchase?.status, 'refunded');
  assert.equal(refunded.wallet.couponBalance, 720);
  assert.equal(refunded.wallet.ownedSkins.includes(makeSkinKey('blade', 'crimson_ronin')), false);

  // Refund top-up request deducts balance cleanly
  const topupRefund = store.refund({
    requestId: request.id,
    adminUser: 'admin',
    note: 'Bank reversal',
  });
  assert.equal(topupRefund.request?.status, 'refunded');
  assert.equal(topupRefund.wallet.couponBalance, 0);
});

test('idempotent client upsert helpers deduplicate duplicate websocket events', () => {
  const req = {
    id: 'req_1',
    playerId: 'player_1',
    playerLabel: 'P1',
    packId: 'pack_100',
    packLabel: 'แพ็กเริ่มต้น',
    priceTHB: 35,
    coupons: 100,
    bonusCoupons: 0,
    totalCoupons: 100,
    paymentRef: 'TXN',
    status: 'pending' as const,
    createdAt: '2026-12-30T00:00:00.000Z',
    updatedAt: '2026-12-30T00:00:00.000Z',
  };
  let reqs = upsertRequest([], req);
  reqs = upsertRequest(reqs, req);
  assert.equal(reqs.length, 1);
  reqs = upsertRequest(reqs, { ...req, status: 'approved', updatedAt: '2026-12-30T00:01:00.000Z' });
  assert.equal(reqs.length, 1);
  assert.equal(reqs[0].status, 'approved');

  const pur = {
    id: 'pur_1',
    playerId: 'player_1',
    playerLabel: 'P1',
    heroId: 'gunner' as const,
    skinId: 'cyber_marksman',
    skinKey: 'gunner:cyber_marksman',
    skinNameTH: 'มือปืนไซเบอร์',
    skinNameEN: 'Cyber Marksman',
    price: 180,
    status: 'completed' as const,
    createdAt: '2026-12-30T00:02:00.000Z',
    updatedAt: '2026-12-30T00:02:00.000Z',
  };
  let purs = upsertPurchase([], pur);
  purs = upsertPurchase(purs, pur);
  assert.equal(purs.length, 1);
});

test('sessions expire cleanly after revoke', () => {
  const store = new CashStore({ disableDisk: true });
  const session = store.createSession('admin');
  assert.ok(store.getSession(session.token));
  store.revokeSession(session.token);
  assert.equal(store.getSession(session.token), null);
});

test('cash API and WS URL normalizers honor 8787 defaults and preserve existing paths', async () => {
  const { DEFAULT_CASH_API_URL, DEFAULT_CASH_WS_URL, normalizeCashApiUrl, normalizeCashWsUrl } =
    await import('../src/game/cashApi.ts');
  assert.equal(DEFAULT_CASH_API_URL, 'http://localhost:8787');
  assert.equal(DEFAULT_CASH_WS_URL, 'ws://localhost:8787');
  assert.equal(normalizeCashApiUrl('http://localhost:8787/'), 'http://localhost:8787');
  assert.equal(
    normalizeCashWsUrl('ws://localhost:8787', 'player_abc'),
    'ws://localhost:8787/ws/cash?playerId=player_abc'
  );
  assert.equal(
    normalizeCashWsUrl('wss://example.com/custom-ws?room=vip', 'player_xyz'),
    'wss://example.com/custom-ws?room=vip&playerId=player_xyz'
  );
  assert.equal(
    normalizeCashApiUrl('[https://ais-dev-example.run.app/](https://ais-dev-example.run.app/)'),
    'https://ais-dev-example.run.app'
  );
  assert.equal(normalizeCashApiUrl('not-a-valid-url'), '');
  assert.equal(
    normalizeCashWsUrl('[https://ais-dev-example.run.app](https://ais-dev-example.run.app)'),
    'wss://ais-dev-example.run.app/ws/cash'
  );
});

test('player registration persists isolated wallets and enforces strict role separation from admin', () => {
  const store = new CashStore({ disableDisk: true });
  const envCfg = {
    ADMIN_USER: 'root_admin',
    ADMIN_PASSWORD_HASH: hashPasswordScrypt('AdminPass#2026'),
  };

  // Reserved admin username cannot be registered as a player
  assert.throws(
    () =>
      store.registerPlayer(
        { username: 'root_admin', password: 'PlayerPassword123', displayName: 'Fake' },
        envCfg
      ),
    (err) => err instanceof CashStoreError && err.statusCode === 409
  );

  // Register player 1
  const p1 = store.registerPlayer(
    { username: 'hero_one', password: 'PlayerPassword123', displayName: 'นักรบหนึ่ง' },
    envCfg
  );
  assert.equal(p1.user.role, 'player');
  assert.equal(p1.user.displayName, 'นักรบหนึ่ง');
  assert.equal(p1.wallet.couponBalance, 0);

  // Duplicate username rejected case-insensitively
  assert.throws(
    () => store.registerPlayer({ username: 'HERO_ONE', password: 'AnotherPassword123' }, envCfg),
    (err) => err instanceof CashStoreError && err.statusCode === 409
  );

  // Register player 2 and verify wallet isolation
  const p2 = store.registerPlayer(
    { username: 'hero_two', password: 'PlayerPassword456' },
    envCfg
  );
  assert.equal(p2.user.displayName, 'hero_two');
  assert.notEqual(p1.user.userId, p2.user.userId);

  const { request } = store.createTopUpRequest({
    playerId: p1.user.userId,
    playerLabel: p1.user.displayName,
    packId: 'pack_300',
    paymentRef: 'SLIP-ISO-01',
  });
  store.decideRequest({ requestId: request.id, decision: 'approve', adminUser: 'root_admin' });

  assert.equal(store.getPlayerSnapshot(p1.user.userId).couponBalance, 340);
  assert.equal(store.getPlayerSnapshot(p2.user.userId).couponBalance, 0);

  // Unified login resolves strict server roles
  const loginP1 = store.verifyUserCredentials('hero_one', 'PlayerPassword123', envCfg);
  assert.equal(loginP1.ok, true);
  if (loginP1.ok) assert.equal(loginP1.user.role, 'player');

  const loginAdmin = store.verifyUserCredentials('root_admin', 'AdminPass#2026', envCfg);
  assert.equal(loginAdmin.ok, true);
  if (loginAdmin.ok) assert.equal(loginAdmin.user.role, 'admin');

  const badLogin = store.verifyUserCredentials('hero_one', 'wrong-pass', envCfg);
  assert.equal(badLogin.ok, false);

  // Admin session retains role === 'admin', player session retains role === 'player'
  if (loginP1.ok && loginAdmin.ok) {
    const sPlayer = store.createAuthSession(loginP1.user);
    const sAdmin = store.createAuthSession(loginAdmin.user);
    assert.equal(store.getSession(sPlayer.token)?.role, 'player');
    assert.equal(store.getSession(sAdmin.token)?.role, 'admin');
  }
});

test('per-user HUD layout is sanitized and isolated between player accounts', () => {
  const store = new CashStore({ disableDisk: true });
  const p1 = store.registerPlayer({ username: 'touch_one', password: 'Password123!' }, {});
  const p2 = store.registerPlayer({ username: 'touch_two', password: 'Password123!' }, {});

  assert.equal(store.getPlayerHudLayout(p1.user.userId), null);

  const saved = store.savePlayerHudLayout(p1.user.userId, {
    presetId: 'four_finger_claw',
    snapToGrid: false,
    gridStepPct: 4,
    controls: {
      fire: { x: 200, y: -10, scale: 9, opacity: 0.01, visible: false, locked: true },
      recall: { x: 48, y: 80, scale: 0.9, opacity: 0.7, visible: false, locked: false },
    },
  });

  assert.equal(saved.presetId, 'four_finger_claw');
  assert.equal(saved.controls.fire.x, 97);
  assert.equal(saved.controls.fire.y, 5);
  assert.equal(saved.controls.fire.scale, 1.6);
  assert.equal(saved.controls.fire.opacity, 0.25);
  assert.equal(saved.controls.fire.visible, true); // required control cannot be hidden
  assert.equal(saved.controls.fire.locked, true);
  assert.equal(saved.controls.recall.visible, false); // optional control can be hidden

  assert.deepEqual(store.getPlayerHudLayout(p1.user.userId), saved);
  assert.equal(store.getPlayerHudLayout(p2.user.userId), null);
});

