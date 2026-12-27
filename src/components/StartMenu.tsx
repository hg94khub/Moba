import { useState } from 'react';
import { Crosshair, Play, Shield, Sparkles, Swords, Syringe, Volume2, VolumeX } from 'lucide-react';
import { DIFFICULTY_CONFIG, HERO_LIST } from '../game/constants';
import { HERO_PORTRAITS } from '../game/portraits';
import type { Difficulty, HeroId, SkillKey } from '../game/types';

interface StartMenuProps {
  selectedHero: HeroId;
  difficulty: Difficulty;
  muted: boolean;
  onSelectHero: (h: HeroId) => void;
  onSelectDifficulty: (d: Difficulty) => void;
  onToggleMute: () => void;
  onStart: () => void;
}

type InspectSkillKey = 'rmb' | SkillKey;
type PreviewMode = 'front' | 'turnaround';

const SHOWCASE_BOX: Record<HeroId, { front: string; turnaround: string }> = {
  gunner: {
    front: '268 12 240 375',
    turnaround: '268 12 976 375',
  },
  mage: {
    front: '250 422 280 390',
    turnaround: '250 422 996 390',
  },
  tank: {
    front: '248 844 295 394',
    turnaround: '248 844 996 394',
  },
  wisp: {
    front: '15 300 280 470',
    turnaround: '15 300 995 470',
  },
  blade: {
    front: '340 75 610 595',
    turnaround: '0 0 1344 756',
  },
};

function heroIcon(id: HeroId, cls = 'w-4 h-4') {
  if (id === 'gunner') return <Crosshair className={cls} />;
  if (id === 'mage') return <Sparkles className={cls} />;
  if (id === 'wisp') return <Syringe className={cls} />;
  if (id === 'blade') return <Swords className={cls} />;
  return <Shield className={cls} />;
}

export function StartMenu({
  selectedHero,
  difficulty,
  muted,
  onSelectHero,
  onSelectDifficulty,
  onToggleMute,
  onStart,
}: StartMenuProps) {
  const [inspectSkill, setInspectSkill] = useState<InspectSkillKey>('q');
  const [previewMode, setPreviewMode] = useState<PreviewMode>('front');

  const activeIdx = Math.max(0, HERO_LIST.findIndex((h) => h.id === selectedHero));
  const activeHero = HERO_LIST[activeIdx] ?? HERO_LIST[0];
  const activePortrait = HERO_PORTRAITS[activeHero.id];
  const activeShowcase = SHOWCASE_BOX[activeHero.id][previewMode];
  const [vx, vy, vw, vh] = activeShowcase.split(' ').map(Number);
  const clipId = `showcase-clip-${activeHero.id}-${previewMode}`;

  const maxHpRef = Math.max(...HERO_LIST.map((h) => h.maxHp));
  const maxAtkRef = Math.max(...HERO_LIST.map((h) => h.attackDamage));
  const maxArmorRef = Math.max(...HERO_LIST.map((h) => h.armor));
  const maxSpeedRef = Math.max(...HERO_LIST.map((h) => h.moveSpeed));

  const statRows = [
    { label: 'พลังชีวิต', value: String(activeHero.maxHp), pct: (activeHero.maxHp / maxHpRef) * 100, color: '#34d399' },
    { label: 'พลังโจมตี', value: String(activeHero.attackDamage), pct: (activeHero.attackDamage / maxAtkRef) * 100, color: '#fbbf24' },
    { label: 'เกราะป้องกัน', value: String(activeHero.armor), pct: (activeHero.armor / maxArmorRef) * 100, color: '#60a5fa' },
    { label: 'ความเร็วเดิน', value: activeHero.moveSpeed.toFixed(1), pct: (activeHero.moveSpeed / maxSpeedRef) * 100, color: '#22d3ee' },
  ];

  const activeSkillDetail =
    inspectSkill === 'rmb'
      ? {
          keyLabel: 'คลิกขวา',
          name: activeHero.rmbName,
          description: activeHero.rmbDescription,
          cooldown: activeHero.rmbCooldown,
          manaCost: activeHero.rmbManaCost,
          color: activeHero.accentColor,
          shortTag: 'ท่าเสริม',
        }
      : {
          keyLabel: inspectSkill.toUpperCase(),
          name: activeHero.skills[inspectSkill].name,
          description: activeHero.skills[inspectSkill].description,
          cooldown: activeHero.skills[inspectSkill].cooldown,
          manaCost: activeHero.skills[inspectSkill].manaCost,
          color: activeHero.skills[inspectSkill].color,
          shortTag: activeHero.skills[inspectSkill].shortTag,
        };

  return (
    <div className="fixed inset-0 z-20 overflow-y-auto overflow-x-hidden">
      {/* Contrast scrim over the live 3D battlefield */}
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-br from-slate-950/82 via-slate-950/48 to-slate-950/90 -z-10" />

      <div className="min-h-full w-full max-w-7xl mx-auto px-4 py-3 md:px-6 md:py-4 flex flex-col gap-3">
        {/* Top Bar */}
        <header className="flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-baseline gap-3 min-w-0">
          <h1 className="font-display text-2xl md:text-4xl font-bold text-white tracking-tight whitespace-nowrap">
            ศึกป้อมปราการ 3D
          </h1>
          <span className="hidden sm:inline text-xs text-slate-300/90 whitespace-nowrap">
            อารีน่า 5v5 · 3 เลน · หมอกสงคราม
          </span>
        </div>

        <button
          onClick={onToggleMute}
          className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900/90 border border-slate-700 text-slate-200 hover:bg-slate-800 hover:text-white transition-colors text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
          aria-label="เปิดหรือปิดเสียง"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          <span>{muted ? 'ปิดเสียง' : 'เสียงเปิด'}</span>
        </button>
      </header>

        {/* Center Split: Hero Spotlight Showcase + Stats & Skill Inspector */}
        <main className="flex-1 w-full grid grid-cols-1 lg:grid-cols-[minmax(0,1.22fr)_minmax(340px,0.88fr)] gap-3.5 lg:gap-4 items-stretch">
          {/* Left: Large Hero Spotlight Stage */}
          <section className="relative h-[300px] sm:h-[360px] lg:h-auto lg:min-h-[440px] rounded-2xl border border-slate-700/80 overflow-hidden flex flex-col bg-slate-950/75 shadow-xl">
          {/* Studio backdrop tinted subtly per hero */}
          <div
            className="absolute inset-0 transition-colors duration-200"
            style={{ backgroundColor: activePortrait.bg }}
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(circle at 50% 42%, ${activeHero.accentColor}38 0%, transparent 58%)`,
            }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/12 to-slate-950/48" />

          {/* Showcase top controls */}
          <div className="relative z-10 flex items-center justify-between gap-3 px-4 py-3">
            <span className="text-xs font-display font-semibold text-white/90 tabular-nums">
              {String(activeIdx + 1).padStart(2, '0')} / {String(HERO_LIST.length).padStart(2, '0')}
            </span>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-950/80 border border-slate-700/80">
              <button
                onClick={() => setPreviewMode('front')}
                className={`px-3 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  previewMode === 'front' ? 'bg-white text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                มุมหน้า
              </button>
              <button
                onClick={() => setPreviewMode('turnaround')}
                className={`px-3 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  previewMode === 'turnaround' ? 'bg-white text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                รอบตัว
              </button>
            </div>
          </div>

          {/* Full hero illustration */}
          <div className="relative z-0 flex-1 min-h-0 px-3 pb-2 flex items-center justify-center overflow-hidden">
            <svg
              viewBox={activeShowcase}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-full block"
              aria-label={activeHero.title}
            >
              <defs>
                <clipPath id={clipId}>
                  <rect x={vx} y={vy} width={vw} height={vh} />
                </clipPath>
              </defs>
              <image
                href={activePortrait.href}
                width={activePortrait.width}
                height={activePortrait.height}
                clipPath={`url(#${clipId})`}
              />
            </svg>
          </div>

          {/* Bottom identity strip inside spotlight */}
          <div className="relative z-10 px-5 pb-4 pt-2 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs text-slate-200/90 mb-0.5">
                {activeHero.name} · {activeHero.role}
              </div>
              <h2 className="font-display text-2xl md:text-4xl font-bold text-white leading-none tracking-tight">
                {activeHero.title}
              </h2>
            </div>

            <div className="text-right text-xs text-slate-200/90 tabular-nums shrink-0">
              <div>{activeHero.isMelee ? 'โจมตีระยะประชิด' : `ระยะยิง ${activeHero.attackRange} ม.`}</div>
              <div className="text-slate-300/80">ความเร็วโจมตี {activeHero.attackSpeed.toFixed(2)}/วิ</div>
            </div>
          </div>
        </section>

          {/* Right: Hero Details, Comparative Stat Bars & Skill Inspector */}
          <section className="rounded-2xl bg-slate-950/92 border border-slate-700/80 p-4 md:p-5 flex flex-col justify-between gap-3.5 shadow-xl">
          {/* Identity + Summary */}
          <div>
            <div className="flex items-center gap-3 mb-2.5">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-950 shrink-0"
                style={{ backgroundColor: activeHero.accentColor }}
              >
                {heroIcon(activeHero.id, 'w-5 h-5')}
              </div>
              <div className="min-w-0">
                <div className="font-display text-xl font-bold text-white leading-tight truncate">
                  {activeHero.title}
                </div>
                <div className="text-xs text-slate-400 truncate">
                  {activeHero.name} · {activeHero.role}
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{activeHero.summary}</p>
          </div>

          {/* Comparative Stat Bars */}
          <div className="flex flex-col gap-2.5 border-t border-slate-800/90 pt-4">
            <div className="text-xs font-medium text-slate-400">ค่าสถานะเริ่มต้น</div>
            {statRows.map((s) => (
              <div key={s.label} className="grid grid-cols-[88px_1fr_42px] items-center gap-3 text-xs">
                <span className="text-slate-300">{s.label}</span>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{ width: `${Math.max(12, Math.min(100, s.pct))}%`, backgroundColor: s.color }}
                  />
                </div>
                <span className="text-right font-display font-semibold text-white tabular-nums">{s.value}</span>
              </div>
            ))}
          </div>

          {/* Interactive Skill Inspector */}
          <div className="border-t border-slate-800/90 pt-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-400">ความสามารถของฮีโร่</span>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {activeSkillDetail.shortTag}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {(['rmb', 'q', 'e', 'r'] as InspectSkillKey[]).map((k) => {
                const selected = inspectSkill === k;
                const skColor = k === 'rmb' ? activeHero.accentColor : activeHero.skills[k].color;
                const label = k === 'rmb' ? 'RMB' : k.toUpperCase();
                const shortName = k === 'rmb' ? 'ท่าเสริม' : activeHero.skills[k].shortTag;
                return (
                  <button
                    key={k}
                    onClick={() => setInspectSkill(k)}
                    onMouseEnter={() => setInspectSkill(k)}
                    className={`flex flex-col items-center justify-center gap-0.5 py-2 px-1.5 rounded-xl border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}
                    style={selected ? { borderColor: skColor } : undefined}
                  >
                    <span
                      className="font-display font-bold text-sm leading-tight"
                      style={{ color: selected ? skColor : undefined }}
                    >
                      {label}
                    </span>
                    <span className="text-[10px] truncate max-w-full">{shortName}</span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 min-h-[96px] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-display font-bold text-sm text-white truncate">
                    {activeSkillDetail.keyLabel} · {activeSkillDetail.name}
                  </span>
                  <div className="text-[11px] text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                    {activeSkillDetail.cooldown} วิ · มานา {activeSkillDetail.manaCost}
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{activeSkillDetail.description}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

        {/* Bottom Draft Dock: Roster Strip + Difficulty + Start CTA */}
        <footer className="w-full flex flex-col gap-2 shrink-0 mt-auto pt-0.5">
        <div className="rounded-2xl bg-slate-950/92 border border-slate-700/80 p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-xl">
          {/* 5-Hero Roster Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 flex-1 min-w-0">
            {HERO_LIST.map((hero) => {
              const active = hero.id === selectedHero;
              const p = HERO_PORTRAITS[hero.id];
              return (
                <button
                  key={hero.id}
                  onClick={() => onSelectHero(hero.id)}
                  className={`flex items-center gap-2 p-1.5 xl:p-2 rounded-xl border text-left transition-colors cursor-pointer min-w-0 ${
                    active
                      ? 'bg-slate-900 text-white shadow-md'
                      : 'bg-slate-900/45 border-slate-800 text-slate-300 hover:bg-slate-900/80 hover:border-slate-600'
                  }`}
                  style={active ? { borderColor: hero.accentColor } : undefined}
                >
                  <div
                    className="w-10 h-10 xl:w-11 xl:h-11 rounded-full overflow-hidden shrink-0 border-2"
                    style={{
                      backgroundColor: p.bg,
                      borderColor: active ? hero.accentColor : 'rgba(100,116,139,0.6)',
                    }}
                  >
                    <svg
                      viewBox={p.viewBox}
                      preserveAspectRatio="xMidYMid slice"
                      className="w-full h-full block"
                      aria-hidden="true"
                    >
                      <image href={p.href} width={p.width} height={p.height} />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-display font-bold text-sm leading-tight truncate text-white">
                      {hero.title}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">{hero.name}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Difficulty + Primary CTA */}
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-end gap-2.5 shrink-0">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-700/90">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  onClick={() => onSelectDifficulty(d)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    difficulty === d
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {DIFFICULTY_CONFIG[d].label}
                </button>
              ))}
            </div>

            <button
              onClick={onStart}
              className="flex items-center justify-center gap-2 px-7 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-base transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-md"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>เริ่มเกม</span>
            </button>
          </div>
        </div>

        {/* Quiet controls line */}
        <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 text-[11px] text-slate-300/85">
          <span>WASD เดิน</span>
          <span aria-hidden="true">·</span>
          <span>เมาส์ เล็ง</span>
          <span aria-hidden="true">·</span>
          <span>Shift วิ่ง</span>
          <span aria-hidden="true">·</span>
          <span>Space กระโดด</span>
          <span aria-hidden="true">·</span>
          <span>คลิกซ้าย/ขวา โจมตี</span>
          <span aria-hidden="true">·</span>
          <span>Q / E / R สกิล</span>
          <span aria-hidden="true">·</span>
          <span>B วาร์ปกลับฐาน</span>
          <span aria-hidden="true">·</span>
          <span>P ร้านค้า</span>
          <span aria-hidden="true">·</span>
          <span>Tab คะแนน</span>
        </div>
        </footer>
      </div>
    </div>
  );
}
