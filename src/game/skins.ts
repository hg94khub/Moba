import * as THREE from 'three';
import type { HeroId } from './types';

export type SkinRarity = 'standard' | 'rare' | 'epic' | 'legendary';

export interface HeroSkinPalette {
  primary: string;
  secondary: string;
  accent: string;
  emissive: string;
  metalness: number;
  roughness: number;
  trailTint?: string;
}

export interface HeroSkinDefinition {
  id: string;
  heroId: HeroId;
  nameTH: string;
  nameEN: string;
  rarity: SkinRarity;
  palette: HeroSkinPalette;
  isDefault?: boolean;
}

export type SelectedSkinMap = Record<HeroId, string>;

export const SKINS_STORAGE_KEY = 'moba_fps_selected_skins_v1';

export const RARITY_META: Record<SkinRarity, { labelTH: string; color: string; border: string }> = {
  standard: { labelTH: 'ปกติ', color: '#cbd5e1', border: 'rgba(148,163,184,0.45)' },
  rare: { labelTH: 'แรร์', color: '#38bdf8', border: 'rgba(56,189,248,0.65)' },
  epic: { labelTH: 'อีปิก', color: '#c084fc', border: 'rgba(192,132,252,0.72)' },
  legendary: { labelTH: 'ตำนาน', color: '#fbbf24', border: 'rgba(251,191,36,0.85)' },
};

export const HERO_SKINS: Record<HeroId, HeroSkinDefinition[]> = {
  gunner: [
    {
      id: 'default',
      heroId: 'gunner',
      nameTH: 'ชุดมาตรฐาน',
      nameEN: 'Default',
      rarity: 'standard',
      isDefault: true,
      palette: {
        primary: '#f4f7fc',
        secondary: '#2563eb',
        accent: '#f59e0b',
        emissive: '#38bdf8',
        metalness: 0.25,
        roughness: 0.55,
      },
    },
    {
      id: 'cyber_marksman',
      heroId: 'gunner',
      nameTH: 'มือปืนไซเบอร์',
      nameEN: 'Cyber Marksman',
      rarity: 'rare',
      palette: {
        primary: '#1e293b',
        secondary: '#0f172a',
        accent: '#22d3ee',
        emissive: '#06b6d4',
        metalness: 0.68,
        roughness: 0.28,
        trailTint: '#22d3ee',
      },
    },
    {
      id: 'arctic_ranger',
      heroId: 'gunner',
      nameTH: 'เรนเจอร์น้ำแข็ง',
      nameEN: 'Arctic Ranger',
      rarity: 'epic',
      palette: {
        primary: '#e0f2fe',
        secondary: '#0284c7',
        accent: '#38bdf8',
        emissive: '#7dd3fc',
        metalness: 0.22,
        roughness: 0.34,
        trailTint: '#7dd3fc',
      },
    },
  ],
  mage: [
    {
      id: 'default',
      heroId: 'mage',
      nameTH: 'ชุดมาตรฐาน',
      nameEN: 'Default',
      rarity: 'standard',
      isDefault: true,
      palette: {
        primary: '#6b3fd6',
        secondary: '#f8f8ff',
        accent: '#38bdf8',
        emissive: '#c084fc',
        metalness: 0.14,
        roughness: 0.55,
      },
    },
    {
      id: 'solar_mage',
      heroId: 'mage',
      nameTH: 'จอมเวทย์สุริยัน',
      nameEN: 'Solar Mage',
      rarity: 'legendary',
      palette: {
        primary: '#d97706',
        secondary: '#7c2d12',
        accent: '#fbbf24',
        emissive: '#ea580c',
        metalness: 0.62,
        roughness: 0.26,
        trailTint: '#fb923c',
      },
    },
    {
      id: 'astral_crystal',
      heroId: 'mage',
      nameTH: 'ผลึกดารา',
      nameEN: 'Astral Crystal',
      rarity: 'epic',
      palette: {
        primary: '#7c3aed',
        secondary: '#1e1b4b',
        accent: '#22d3ee',
        emissive: '#c084fc',
        metalness: 0.38,
        roughness: 0.22,
        trailTint: '#22d3ee',
      },
    },
  ],
  tank: [
    {
      id: 'default',
      heroId: 'tank',
      nameTH: 'ชุดมาตรฐาน',
      nameEN: 'Default',
      rarity: 'standard',
      isDefault: true,
      palette: {
        primary: '#2563eb',
        secondary: '#e2e8f0',
        accent: '#10b981',
        emissive: '#38bdf8',
        metalness: 0.5,
        roughness: 0.35,
      },
    },
    {
      id: 'crimson_bastion',
      heroId: 'tank',
      nameTH: 'ป้อมปราการโลหิต',
      nameEN: 'Crimson Bastion',
      rarity: 'legendary',
      palette: {
        primary: '#991b1b',
        secondary: '#0f172a',
        accent: '#ef4444',
        emissive: '#dc2626',
        metalness: 0.62,
        roughness: 0.34,
        trailTint: '#ef4444',
      },
    },
    {
      id: 'ancient_obelisk',
      heroId: 'tank',
      nameTH: 'เสาหินโบราณ',
      nameEN: 'Ancient Obelisk',
      rarity: 'epic',
      palette: {
        primary: '#d6c29f',
        secondary: '#44403c',
        accent: '#10b981',
        emissive: '#34d399',
        metalness: 0.28,
        roughness: 0.56,
        trailTint: '#10b981',
      },
    },
  ],
  wisp: [
    {
      id: 'default',
      heroId: 'wisp',
      nameTH: 'ชุดมาตรฐาน',
      nameEN: 'Default',
      rarity: 'standard',
      isDefault: true,
      palette: {
        primary: '#1e293b',
        secondary: '#334155',
        accent: '#22d3ee',
        emissive: '#2dd4bf',
        metalness: 0.35,
        roughness: 0.55,
      },
    },
    {
      id: 'soul_lantern',
      heroId: 'wisp',
      nameTH: 'โคมวิญญาณ',
      nameEN: 'Soul Lantern',
      rarity: 'epic',
      palette: {
        primary: '#0f766e',
        secondary: '#134e4a',
        accent: '#f59e0b',
        emissive: '#2dd4bf',
        metalness: 0.44,
        roughness: 0.32,
        trailTint: '#2dd4bf',
      },
    },
    {
      id: 'lunar_medic',
      heroId: 'wisp',
      nameTH: 'แพทย์จันทรา',
      nameEN: 'Lunar Medic',
      rarity: 'rare',
      palette: {
        primary: '#cbd5e1',
        secondary: '#312e81',
        accent: '#818cf8',
        emissive: '#6366f1',
        metalness: 0.65,
        roughness: 0.24,
        trailTint: '#818cf8',
      },
    },
  ],
  blade: [
    {
      id: 'default',
      heroId: 'blade',
      nameTH: 'ชุดมาตรฐาน',
      nameEN: 'Default',
      rarity: 'standard',
      isDefault: true,
      palette: {
        primary: '#e2e8f0',
        secondary: '#2563eb',
        accent: '#60a5fa',
        emissive: '#38bdf8',
        metalness: 0.52,
        roughness: 0.32,
      },
    },
    {
      id: 'crimson_ronin',
      heroId: 'blade',
      nameTH: 'โรนินชาด',
      nameEN: 'Crimson Ronin',
      rarity: 'legendary',
      palette: {
        primary: '#9f1239',
        secondary: '#09090b',
        accent: '#ef4444',
        emissive: '#dc2626',
        metalness: 0.5,
        roughness: 0.32,
        trailTint: '#f43f5e',
      },
    },
    {
      id: 'mecha_blade',
      heroId: 'blade',
      nameTH: 'ดาบจักรกล',
      nameEN: 'Mecha Blade',
      rarity: 'epic',
      palette: {
        primary: '#94a3b8',
        secondary: '#1f2937',
        accent: '#f97316',
        emissive: '#fb923c',
        metalness: 0.78,
        roughness: 0.22,
        trailTint: '#f97316',
      },
    },
  ],
};

export function createDefaultSkinMap(): SelectedSkinMap {
  return {
    gunner: 'default',
    mage: 'default',
    tank: 'default',
    wisp: 'default',
    blade: 'default',
  };
}

export function getHeroSkins(heroId: HeroId): HeroSkinDefinition[] {
  return HERO_SKINS[heroId];
}

export function getSkinById(heroId: HeroId, skinId?: string): HeroSkinDefinition {
  const list = HERO_SKINS[heroId];
  return list.find((s) => s.id === skinId) ?? list[0];
}

export function getAllNonDefaultSkins(): HeroSkinDefinition[] {
  return (Object.keys(HERO_SKINS) as HeroId[]).flatMap((id) =>
    HERO_SKINS[id].filter((s) => !s.isDefault)
  );
}

export function loadSelectedSkins(): SelectedSkinMap {
  const fallback = createDefaultSkinMap();
  if (typeof window === 'undefined' || !window.localStorage) return fallback;
  try {
    const raw = window.localStorage.getItem(SKINS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SelectedSkinMap>;
    for (const heroId of Object.keys(HERO_SKINS) as HeroId[]) {
      const candidate = parsed[heroId];
      if (typeof candidate === 'string') {
        const valid = getHeroSkins(heroId).some((s) => s.id === candidate);
        if (valid) fallback[heroId] = candidate;
      }
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function saveSelectedSkins(map: SelectedSkinMap): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(SKINS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export function getSkinAccentColor(heroId: HeroId, skinId: string, fallbackHex: string): string {
  const skin = getSkinById(heroId, skinId);
  return skin.isDefault ? fallbackHex : skin.palette.accent;
}

export function blendHexColor(baseHex: number, tintHex: string, strength = 0.58): number {
  const base = new THREE.Color(baseHex);
  const tint = new THREE.Color(tintHex);
  base.lerp(tint, Math.max(0, Math.min(1, strength)));
  return base.getHex();
}

interface StoredBaseMaterial {
  color: THREE.Color;
  emissive: THREE.Color;
  emissiveIntensity: number;
  metalness: number;
  roughness: number;
}

function isWarmSkinColor(c: THREE.Color): boolean {
  // Matches warm peach chibi skin tones (~#f8d5bd) so character faces/hands keep natural skin color
  return c.r > 0.85 && c.g > 0.62 && c.b > 0.44 && c.r > c.g && c.g >= c.b && c.r - c.b > 0.16;
}

function getLuminance(c: THREE.Color): number {
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
}

/**
 * Applies a HeroSkinDefinition palette to a 3D hero or viewmodel group in real time.
 * Stores original PBR material attributes on userData so switching back to Default restores them faithfully.
 */
export function applySkinToHeroModel(root: THREE.Object3D, skin: HeroSkinDefinition): void {
  const primaryCol = new THREE.Color(skin.palette.primary);
  const secondaryCol = new THREE.Color(skin.palette.secondary);
  const accentCol = new THREE.Color(skin.palette.accent);
  const emissiveCol = new THREE.Color(skin.palette.emissive);

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    // Skip flat team ground ring & invisible shield shell
    if (mesh.geometry?.type === 'RingGeometry') return;
    if (!mesh.material) return;

    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const rawMat of mats) {
      if (
        !(rawMat instanceof THREE.MeshStandardMaterial) &&
        !(rawMat instanceof THREE.MeshPhysicalMaterial)
      ) {
        continue;
      }
      // Preserve textured anime face patches
      if (rawMat.map) continue;

      if (!rawMat.userData.__skinBase) {
        rawMat.userData.__skinBase = {
          color: rawMat.color.clone(),
          emissive: rawMat.emissive.clone(),
          emissiveIntensity: rawMat.emissiveIntensity,
          metalness: rawMat.metalness,
          roughness: rawMat.roughness,
        } satisfies StoredBaseMaterial;
      }

      const base = rawMat.userData.__skinBase as StoredBaseMaterial;

      if (skin.isDefault) {
        rawMat.color.copy(base.color);
        rawMat.emissive.copy(base.emissive);
        rawMat.emissiveIntensity = base.emissiveIntensity;
        rawMat.metalness = base.metalness;
        rawMat.roughness = base.roughness;
        rawMat.needsUpdate = true;
        continue;
      }

      const isEmissive = base.emissiveIntensity > 0.2 && getLuminance(base.emissive) > 0.03;

      // Leave warm skin tones untouched so faces, ears & bare legs remain natural
      if (!isEmissive && isWarmSkinColor(base.color)) {
        rawMat.color.copy(base.color);
        continue;
      }

      const lum = getLuminance(base.color);
      const hsl = { h: 0, s: 0, l: 0 };
      base.color.getHSL(hsl);

      if (isEmissive) {
        // True emissive parts only: visors, gun rails, mage orbs, crystal inlays, sword energy cores
        rawMat.color.copy(accentCol);
        rawMat.emissive.copy(emissiveCol);
        rawMat.emissiveIntensity = Math.min(Math.max(base.emissiveIntensity, 1.05), 1.8);
      } else if (lum < 0.018 && base.metalness < 0.4) {
        // Pure dark pupils/eyes/deep crevices — keep crisp black anchor
        rawMat.color.copy(base.color);
      } else if (base.metalness >= 0.6) {
        // Metallic armor plates & gun barrels use primary/secondary so light armor doesn't wash out to pastel accent
        const target = lum > 0.42 ? primaryCol : secondaryCol;
        rawMat.color.copy(base.color).lerp(target, 0.88);
        rawMat.emissive.setHex(0x000000);
        rawMat.emissiveIntensity = 0;
        rawMat.metalness = Math.min(0.84, (base.metalness + skin.palette.metalness) * 0.52);
        rawMat.roughness = Math.max(0.22, (base.roughness + skin.palette.roughness) * 0.5);
      } else if (lum > 0.68) {
        // Light primary cloth / armor shells (hoodie, robe skirt, white armor)
        rawMat.color.copy(primaryCol);
        rawMat.emissive.setHex(0x000000);
        rawMat.emissiveIntensity = 0;
        rawMat.metalness = Math.min(0.65, skin.palette.metalness * 0.7);
        rawMat.roughness = Math.max(0.24, skin.palette.roughness);
      } else if (hsl.s > 0.22) {
        // Saturated team trim / shoulder pads / cloak / boots / mage hat
        rawMat.color.copy(secondaryCol).lerp(accentCol, lum > 0.24 ? 0.34 : 0.14);
        rawMat.emissive.setHex(0x000000);
        rawMat.emissiveIntensity = 0;
        rawMat.metalness = Math.min(0.7, skin.palette.metalness * 0.75);
        rawMat.roughness = Math.max(0.24, skin.palette.roughness);
      } else if (lum < 0.08) {
        // Deep charcoal / hair shadows — keep grounded depth with subtle secondary tint
        rawMat.color.copy(base.color).lerp(secondaryCol, 0.38);
        rawMat.emissive.setHex(0x000000);
        rawMat.emissiveIntensity = 0;
        rawMat.metalness = base.metalness;
        rawMat.roughness = base.roughness;
      } else {
        // Mid-neutral fabrics & dark armor
        rawMat.color.copy(secondaryCol).lerp(primaryCol, 0.22);
        rawMat.emissive.setHex(0x000000);
        rawMat.emissiveIntensity = 0;
        rawMat.metalness = Math.min(0.6, skin.palette.metalness * 0.55);
        rawMat.roughness = Math.max(0.24, skin.palette.roughness + 0.08);
      }

      rawMat.needsUpdate = true;
    }
  });
}
