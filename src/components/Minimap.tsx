import { HERO_PORTRAITS } from '../game/portraits';
import type { MinimapEntity, MinimapVisionCircle } from '../game/types';

interface MinimapProps {
  entities: MinimapEntity[];
  visionCircles?: MinimapVisionCircle[];
  size?: number;
}

const HERO_INNER_R = 4.1;
const PLAYER_INNER_R = 5.1;

export function Minimap({ entities, visionCircles = [], size = 152 }: MinimapProps) {
  const drones: MinimapEntity[] = [];
  const minions: MinimapEntity[] = [];
  const towers: MinimapEntity[] = [];
  const nexuses: MinimapEntity[] = [];
  const revives: MinimapEntity[] = [];
  const heroes: MinimapEntity[] = [];
  const players: MinimapEntity[] = [];

  for (const e of entities) {
    switch (e.kind) {
      case 'drone':
        drones.push(e);
        break;
      case 'minion':
        minions.push(e);
        break;
      case 'tower':
        towers.push(e);
        break;
      case 'nexus':
        nexuses.push(e);
        break;
      case 'revive':
        revives.push(e);
        break;
      case 'player':
        players.push(e);
        break;
      default:
        heroes.push(e);
        break;
    }
  }

  const renderHeroBadge = (e: MinimapEntity, isPlayer: boolean) => {
    const cx = e.x * 100;
    const cy = e.y * 100;
    const innerR = isPlayer ? PLAYER_INNER_R : HERO_INNER_R;
    const clipId = isPlayer ? 'mm-clip-player' : 'mm-clip-hero';
    const ringCol = isPlayer ? '#fde047' : e.team === 'blue' ? '#38bdf8' : '#f87171';
    const portrait = e.heroId ? HERO_PORTRAITS[e.heroId] : null;
    const deg = (-(e.yaw ?? 0) * 180) / Math.PI;
    const cloaked = Boolean(e.cloaked);

    return (
      <g key={e.id} transform={`translate(${cx}, ${cy})`} opacity={cloaked ? 0.58 : 1}>
        {/* Rotating directional arrow for the player */}
        {isPlayer && (
          <g transform={`rotate(${deg})`}>
            <polygon
              points={`0,${-(innerR + 3.4)} 2.1,${-(innerR + 0.5)} -2.1,${-(innerR + 0.5)}`}
              fill="#fde047"
              stroke="#0f172a"
              strokeWidth="0.6"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* Outer dark backing for separation over lanes & grass */}
        <circle cx="0" cy="0" r={innerR + 0.9} fill="#0f172a" />

        {/* Cropped circular portrait (falls back to team color if heroId missing) */}
        {portrait ? (
          <g clipPath={`url(#${clipId})`}>
            <circle cx="0" cy="0" r={innerR} fill={portrait.bg} />
            <svg
              x={-innerR}
              y={-innerR}
              width={innerR * 2}
              height={innerR * 2}
              viewBox={portrait.viewBox}
              preserveAspectRatio="xMidYMid slice"
            >
              <image href={portrait.href} width={portrait.width} height={portrait.height} />
            </svg>
          </g>
        ) : (
          <circle cx="0" cy="0" r={innerR} fill={ringCol} />
        )}

        {/* Crisp team/player ring (dashed cyan tint when cloaked) */}
        <circle
          cx="0"
          cy="0"
          r={innerR + 0.15}
          fill="none"
          stroke={cloaked ? '#22d3ee' : ringCol}
          strokeWidth={isPlayer ? 1.1 : 0.85}
          strokeDasharray={cloaked ? '2.2 1.4' : undefined}
        />
      </g>
    );
  };

  return (
    <div
      className="relative rounded-xl border border-slate-600/80 bg-[#1e2f24] overflow-hidden shadow-lg"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full block">
        <defs>
          <clipPath id="mm-clip-hero">
            <circle cx="0" cy="0" r={HERO_INNER_R} />
          </clipPath>
          <clipPath id="mm-clip-player">
            <circle cx="0" cy="0" r={PLAYER_INNER_R} />
          </clipPath>
          <radialGradient id="mm-vision-cutout">
            <stop offset="0%" stopColor="black" stopOpacity="1" />
            <stop offset="72%" stopColor="black" stopOpacity="1" />
            <stop offset="100%" stopColor="black" stopOpacity="0" />
          </radialGradient>
          <mask id="mm-fog-mask">
            <rect x="0" y="0" width="100" height="100" fill="white" />
            {visionCircles.map((vc, idx) => (
              <circle
                key={idx}
                cx={vc.x * 100}
                cy={vc.y * 100}
                r={vc.r * 100}
                fill="url(#mm-vision-cutout)"
              />
            ))}
          </mask>
        </defs>

        {/* Background grass */}
        <rect x="0" y="0" width="100" height="100" fill="#233729" />

        {/* Diagonal River (top-left to bottom-right) */}
        <line x1="12" y1="12" x2="88" y2="88" stroke="#1e6b8a" strokeWidth="7" strokeLinecap="round" opacity="0.85" />

        {/* 3 Lanes */}
        <path d="M 11 89 L 11 11 L 89 11" fill="none" stroke="#8a8172" strokeWidth="6.2" strokeLinejoin="round" />
        <line x1="11" y1="89" x2="89" y2="11" stroke="#8a8172" strokeWidth="6.2" />
        <path d="M 11 89 L 89 89 L 89 11" fill="none" stroke="#8a8172" strokeWidth="6.2" strokeLinejoin="round" />

        {/* Base zones */}
        <circle cx="10" cy="90" r="11" fill="#1d4ed8" opacity="0.45" />
        <circle cx="90" cy="10" r="11" fill="#b91c1c" opacity="0.45" />

        {/* Fog of War veil outside shared team vision */}
        {visionCircles.length > 0 && (
          <rect
            x="0"
            y="0"
            width="100"
            height="100"
            fill="rgba(8, 15, 24, 0.58)"
            mask="url(#mm-fog-mask)"
            pointerEvents="none"
          />
        )}

        {/* Layer 1: Drone vision rings & diamond markers */}
        {drones.map((e) => {
          const cx = e.x * 100;
          const cy = e.y * 100;
          const droneCol = e.team === 'blue' ? '#22d3ee' : '#fb7185';
          const radius = (e.radiusNorm ?? 0.11) * 100;
          return (
            <g key={e.id}>
              <circle
                cx={cx}
                cy={cy}
                r={radius}
                fill={droneCol}
                fillOpacity="0.12"
                stroke={droneCol}
                strokeWidth="0.7"
                strokeOpacity="0.65"
                strokeDasharray="2.2 1.8"
              />
              <polygon
                points={`${cx},${cy - 2.1} ${cx + 2.1},${cy} ${cx},${cy + 2.1} ${cx - 2.1},${cy}`}
                fill={droneCol}
                stroke="#0f172a"
                strokeWidth="0.6"
              />
            </g>
          );
        })}

        {/* Layer 2: Minions */}
        {minions.map((e) => {
          const col = e.team === 'blue' ? '#38bdf8' : '#f87171';
          return <circle key={e.id} cx={e.x * 100} cy={e.y * 100} r="1.25" fill={col} opacity="0.82" />;
        })}

        {/* Layer 3: Towers */}
        {towers.map((e) => {
          const cx = e.x * 100;
          const cy = e.y * 100;
          const col = e.team === 'blue' ? '#38bdf8' : '#f87171';
          return (
            <rect
              key={e.id}
              x={cx - 2.1}
              y={cy - 2.1}
              width="4.2"
              height="4.2"
              rx="0.6"
              fill={col}
              stroke="#0f172a"
              strokeWidth="0.8"
            />
          );
        })}

        {/* Layer 4: Nexuses */}
        {nexuses.map((e) => {
          const cx = e.x * 100;
          const cy = e.y * 100;
          return (
            <polygon
              key={e.id}
              points={`${cx},${cy - 4.4} ${cx + 4.4},${cy} ${cx},${cy + 4.4} ${cx - 4.4},${cy}`}
              fill={e.team === 'blue' ? '#60a5fa' : '#fb7185'}
              stroke="#ffffff"
              strokeWidth="0.9"
            />
          );
        })}

        {/* Layer 5: Revive beacons */}
        {revives.map((e) => {
          const cx = e.x * 100;
          const cy = e.y * 100;
          return (
            <g key={e.id}>
              <circle cx={cx} cy={cy} r="3.4" fill="#0e7490" stroke="#ecfeff" strokeWidth="0.8" />
              <rect x={cx - 0.75} y={cy - 2.1} width="1.5" height="4.2" rx="0.3" fill="#ffffff" />
              <rect x={cx - 2.1} y={cy - 0.75} width="4.2" height="1.5" rx="0.3" fill="#ffffff" />
            </g>
          );
        })}

        {/* Layer 6: Allied & enemy hero portraits */}
        {heroes.map((e) => renderHeroBadge(e, false))}

        {/* Layer 7: Player hero portrait (always on top) */}
        {players.map((e) => renderHeroBadge(e, true))}
      </svg>

      {/* Quiet corner compass labels */}
      <span className="absolute top-1 left-1.5 text-[9px] text-slate-200/75 font-display pointer-events-none">บน</span>
      <span className="absolute bottom-1 right-1.5 text-[9px] text-slate-200/75 font-display pointer-events-none">ล่าง</span>
    </div>
  );
}
