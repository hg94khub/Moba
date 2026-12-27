import { useEffect, useRef, useState } from 'react';
import { EndScreen } from './components/EndScreen';
import { HudOverlay } from './components/HudOverlay';
import { ScoreboardModal } from './components/ScoreboardModal';
import { ShopModal } from './components/ShopModal';
import { StartMenu } from './components/StartMenu';
import { MobaGameEngine } from './game/engine';
import type { Difficulty, HeroId, HudSnapshot } from './game/types';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<MobaGameEngine | null>(null);

  const [snap, setSnap] = useState<HudSnapshot | null>(null);
  const [selectedHero, setSelectedHero] = useState<HeroId>('gunner');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [muted, setMuted] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [scoreboardOpen, setScoreboardOpen] = useState(false);

  // Mount Three.js engine once
  useEffect(() => {
    if (!mountRef.current) return;
    const engine = new MobaGameEngine(mountRef.current, (nextSnap) => {
      setSnap(nextSnap);
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Global P (shop), Tab (scoreboard), Esc key bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!snap || snap.phase !== 'playing') return;
      if (e.code === 'KeyP') {
        e.preventDefault();
        setShopOpen((prev) => {
          const next = !prev;
          engineRef.current?.setShopOpen(next);
          if (next) setScoreboardOpen(false);
          return next;
        });
      } else if (e.code === 'Tab') {
        e.preventDefault();
        setScoreboardOpen((prev) => {
          const next = !prev;
          engineRef.current?.setScoreboardOpen(next);
          return next;
        });
      } else if (e.code === 'KeyV') {
        e.preventDefault();
        engineRef.current?.toggleCameraMode();
      } else if (e.code === 'Escape') {
        setShopOpen(false);
        setScoreboardOpen(false);
        engineRef.current?.setShopOpen(false);
        engineRef.current?.setScoreboardOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [snap?.phase]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    engineRef.current?.audio.setMuted(next);
  };

  const handleStart = () => {
    setShopOpen(false);
    setScoreboardOpen(false);
    engineRef.current?.startGame(selectedHero, difficulty);
  };

  const handleMenu = () => {
    setShopOpen(false);
    setScoreboardOpen(false);
    engineRef.current?.returnToMenu();
  };

  const toggleShop = (open: boolean) => {
    setShopOpen(open);
    engineRef.current?.setShopOpen(open);
  };

  const toggleScoreboard = (open: boolean) => {
    setScoreboardOpen(open);
    engineRef.current?.setScoreboardOpen(open);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950">
      {/* Dedicated isolated WebGL canvas container */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Menu phase */}
      {(!snap || snap.phase === 'menu') && (
        <StartMenu
          selectedHero={selectedHero}
          difficulty={difficulty}
          muted={muted}
          onSelectHero={setSelectedHero}
          onSelectDifficulty={setDifficulty}
          onToggleMute={handleToggleMute}
          onStart={handleStart}
        />
      )}

      {/* Playing phase */}
      {snap && snap.phase === 'playing' && (
        <>
          <HudOverlay
            snap={snap}
            muted={muted}
            onToggleMute={handleToggleMute}
            onSelectCamera={(mode) => engineRef.current?.setCameraMode(mode)}
            onOpenShop={() => toggleShop(!shopOpen)}
            onOpenScoreboard={() => toggleScoreboard(!scoreboardOpen)}
            onMenu={handleMenu}
            onUpgradeSkill={(k) => engineRef.current?.upgradeSkill(k)}
            onCastSkill={(k) => engineRef.current?.castPlayerSkill(k)}
            onRecall={() => engineRef.current?.triggerRecall()}
            onLockPointer={() => engineRef.current?.requestPointerLock()}
          />

          {shopOpen && (
            <ShopModal
              gold={snap.gold}
              items={snap.items}
              inBase={snap.inBase}
              onBuy={(id) => engineRef.current?.buyItem(id)}
              onClose={() => toggleShop(false)}
            />
          )}

          {scoreboardOpen && !shopOpen && (
            <ScoreboardModal
              entries={snap.scoreboard}
              blueKills={snap.blueKills}
              redKills={snap.redKills}
              onClose={() => toggleScoreboard(false)}
            />
          )}
        </>
      )}

      {/* End screen */}
      {snap && snap.phase === 'ended' && (
        <EndScreen snap={snap} onReplay={handleStart} onMenu={handleMenu} />
      )}
    </div>
  );
}
