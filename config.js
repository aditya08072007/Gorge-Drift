// --- Skins Hangar ---
export const PAPER_SKINS = [
  { id: 'ivory', name: 'Ivory Glide', cost: 0, paper: 0xfffdf7, metal: 0.04, rough: 0.42, trail: 0xfff6e3 },
  { id: 'sunset', name: 'Sunset Fold', cost: 250, paper: 0xffb37c, metal: 0.12, rough: 0.35, trail: 0xffd29d },
  { id: 'dusk', name: 'Canyon Dusk', cost: 500, paper: 0x9fd8ff, metal: 0.25, rough: 0.28, trail: 0xd8f3ff },
  { id: 'gold', name: 'Royal Foil', cost: 900, paper: 0xffdf7d, metal: 0.72, rough: 0.22, trail: 0xfff0b3 }
];

// --- Day -> Sunset -> Night -> Morning Cycle ---
export const DAY_CYCLE_KEYS = [
  { t: 0.0, fog: 0xe8b27e, skyMid: 0xffffff, sunColor: 0xffd296, sunIntensity: 2.15, hemiSky: 0xfff0d4, hemiGround: 0x6e3b3b, hemiIntensity: 1.15, sunDisc: 0xfff5d6, sunOpacity: 0.92, exposure: 1.08, bloom: 0.32, coinEmissive: 1.15, stars: 0.0 },
  { t: 0.20, fog: 0xe8b27e, skyMid: 0xffffff, sunColor: 0xffd296, sunIntensity: 2.15, hemiSky: 0xfff0d4, hemiGround: 0x6e3b3b, hemiIntensity: 1.15, sunDisc: 0xfff5d6, sunOpacity: 0.92, exposure: 1.08, bloom: 0.32, coinEmissive: 1.15, stars: 0.0 },
  { t: 0.39, fog: 0xc96b4b, skyMid: 0xff9e73, sunColor: 0xff7b47, sunIntensity: 1.65, hemiSky: 0xffb28a, hemiGround: 0x4a2229, hemiIntensity: 0.9, sunDisc: 0xff9a52, sunOpacity: 0.95, exposure: 1.02, bloom: 0.42, coinEmissive: 1.45, stars: 0.25 },
  { t: 0.58, fog: 0x162238, skyMid: 0x2c4266, sunColor: 0x7da4e8, sunIntensity: 0.72, hemiSky: 0x5c7db8, hemiGround: 0x111827, hemiIntensity: 0.62, sunDisc: 0xdbeafe, sunOpacity: 0.55, exposure: 0.96, bloom: 0.68, coinEmissive: 2.2, stars: 0.95 },
  { t: 0.78, fog: 0x162238, skyMid: 0x2c4266, sunColor: 0x7da4e8, sunIntensity: 0.72, hemiSky: 0x5c7db8, hemiGround: 0x111827, hemiIntensity: 0.62, sunDisc: 0xdbeafe, sunOpacity: 0.55, exposure: 0.96, bloom: 0.68, coinEmissive: 2.2, stars: 0.95 },
  { t: 1.0, fog: 0xe8b27e, skyMid: 0xffffff, sunColor: 0xffd296, sunIntensity: 2.15, hemiSky: 0xfff0d4, hemiGround: 0x6e3b3b, hemiIntensity: 1.15, sunDisc: 0xfff5d6, sunOpacity: 0.92, exposure: 1.08, bloom: 0.32, coinEmissive: 1.15, stars: 0.0 }
];
