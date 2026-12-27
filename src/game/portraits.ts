import type { HeroId } from './types';

export interface HeroPortraitSpec {
  href: string;
  width: number;
  height: number;
  viewBox: string;
  bg: string;
}

const MAIN_SHEET = '/assets/aistudio/c4603310-7a29-4806-812e-8f0da01d8e66_108523ff.png';
const WISP_SHEET = '/assets/aistudio/433642cc-cc16-4ed9-ade8-247902de9a9d_c45d3d11.webp';
const BLADE_SHEET = '/assets/aistudio/watermarked_img_11267695672235810879_63a3c5d1.webp';

export const HERO_PORTRAITS: Record<HeroId, HeroPortraitSpec> = {
  gunner: {
    href: MAIN_SHEET,
    width: 1254,
    height: 1254,
    viewBox: '310 48 136 136',
    bg: '#686e7d',
  },
  mage: {
    href: MAIN_SHEET,
    width: 1254,
    height: 1254,
    viewBox: '308 468 140 140',
    bg: '#686e7d',
  },
  tank: {
    href: MAIN_SHEET,
    width: 1254,
    height: 1254,
    viewBox: '308 886 140 140',
    bg: '#686e7d',
  },
  wisp: {
    href: WISP_SHEET,
    width: 1024,
    height: 1024,
    viewBox: '72 308 122 122',
    bg: '#e6e7ea',
  },
  blade: {
    href: BLADE_SHEET,
    width: 1344,
    height: 756,
    viewBox: '600 104 166 166',
    bg: '#162738',
  },
};
