// ─── Time ─────────────────────────────────────────────────────────────────────
/** One game-hour in real milliseconds (30 s realtime = 1 game-hour) */
export const GAME_HOUR_MS = 30_000;

// ─── Ecology tech ─────────────────────────────────────────────────────────────
/** +25% max livable_space per ecology level */
export const ECOLOGY_LIVABLE_BONUS = 0.25;
/** +20% pop growth rate per ecology level */
export const ECOLOGY_GROWTH_BONUS = 0.20;

// ─── Industry tech ────────────────────────────────────────────────────────────
/** +20% industry points per industry level */
export const INDUSTRY_OUTPUT_BONUS = 0.20;
/** -12% resource consumption from industry allocation per level */
export const INDUSTRY_RESOURCE_REDUCTION = 0.12;

// ─── Population ───────────────────────────────────────────────────────────────
/** Industry allocation multiplies base resource consumption by this factor */
export const INDUSTRY_RESOURCE_FACTOR = 1.8;
/** Pop lost per hour when starving */
export const STARVATION_RATE = 0.07;
/** Minimum population before colony is destroyed */
export const MIN_POPULATION = 0.5;

// ─── Research costs ───────────────────────────────────────────────────────────
/** Base research cost for level 1; doubles each level */
export const RESEARCH_BASE_COST = 100;
/** research cost = RESEARCH_BASE_COST * 2^(level) */
export function researchCostForLevel(currentLevel: number): number {
  return RESEARCH_BASE_COST * Math.pow(2, currentLevel);
}

// ─── Propulsion ranges (ly) ───────────────────────────────────────────────────
export const PROPULSION_RANGES = [0, 5, 12, 30, 80, 2000] as const;
/** Max colonization range in ly for propulsion level */
export function maxRange(propulsionLevel: number): number {
  return PROPULSION_RANGES[Math.min(propulsionLevel, 5)];
}

// ─── Colonization / Transfer cost (industry points) ──────────────────────────
/**
 * Industry cost to send population.
 * cost = livable_space * distance_factor * intra_vs_inter
 * distance_factor = sqrt(distance_ly_from_source) + planet.distance_from_star
 */
export function colonizationCost(
  planetLivableSpace: number,
  distanceFromSourceLy: number,
  planetDistanceFromStar: number,
  propulsionLevel: number
): number {
  const propulsionDiscount = 1 - propulsionLevel * 0.15;
  const distFactor = Math.sqrt(distanceFromSourceLy * 10 + 1) + planetDistanceFromStar * 0.5;
  return Math.round(planetLivableSpace * distFactor * 5 * propulsionDiscount);
}

/** Travel time in game-hours */
export function travelTimeHours(distanceLy: number, propulsionLevel: number): number {
  const speedFactor = 1 + propulsionLevel * 0.5;
  return Math.max(1, Math.ceil(distanceLy * 2 / speedFactor));
}

// ─── Tick scoring ─────────────────────────────────────────────────────────────
export function calcScore(totalPop: number, colonyCount: number, techSum: number): number {
  return Math.round(totalPop * 1 + colonyCount * 500 + techSum * 200);
}

// ─── Tech tree metadata (used in UI) ─────────────────────────────────────────
export const TECH_TREE = {
  propulsion: {
    label: 'Propulsion',
    icon: '🚀',
    color: '#38bdf8',
    levels: [
      { label: 'Chemical Rockets',   desc: 'Reach stars within 5 ly',  range: 5  },
      { label: 'Ion Drive',          desc: 'Reach stars within 12 ly', range: 12 },
      { label: 'Fusion Torch',       desc: 'Reach stars within 30 ly', range: 30 },
      { label: 'Antimatter Drive',   desc: 'Reach stars within 80 ly', range: 80 },
      { label: 'Warp Bubble',        desc: 'Reach any known star',     range: 2000 },
    ],
  },
  ecology: {
    label: 'Ecology',
    icon: '🌿',
    color: '#4ade80',
    levels: [
      { label: 'Terraforming I',    desc: '+25% livable space, +20% growth' },
      { label: 'Terraforming II',   desc: '+50% livable space, +40% growth' },
      { label: 'Biosphere Eng.',    desc: '+75% livable space, +60% growth' },
      { label: 'Gaia Protocol',     desc: '+100% livable space, +80% growth' },
      { label: 'Dyson Ecology',     desc: '+125% livable space, +100% growth' },
    ],
  },
  industry: {
    label: 'Industry',
    icon: '⚙️',
    color: '#fb923c',
    levels: [
      { label: 'Assembly Lines',    desc: '+20% industry output, -12% res use' },
      { label: 'Robotics',          desc: '+40% industry output, -24% res use' },
      { label: 'Nano-fabrication',  desc: '+60% industry output, -36% res use' },
      { label: 'Smart Matter',      desc: '+80% industry output, -48% res use' },
      { label: 'Post-Scarcity',     desc: '+100% industry output, -60% res use' },
    ],
  },
} as const;

export type TechCategory = keyof typeof TECH_TREE;

// ─── Spectral type display helpers ────────────────────────────────────────────
export function spectralColor(type: string): string {
  const first = type[0].toUpperCase();
  const colors: Record<string, string> = {
    O: '#9bb0ff', B: '#aabfff', A: '#cad7ff',
    F: '#f8f7ff', G: '#fff4ea', K: '#ffd2a1',
    M: '#ffcc6f', D: '#e0e0ff', W: '#ff5599',
  };
  return colors[first] ?? '#ffffff';
}

export function spectralRadius(type: string): number {
  if (type.includes('Ia') || type.includes('Ib')) return 9;
  if (type.includes('III')) return 6;
  const first = type[0].toUpperCase();
  const r: Record<string, number> = { O: 6, B: 5, A: 4, F: 3.5, G: 3, K: 2.5, M: 2, D: 1.5 };
  return r[first] ?? 2;
}

export function planetTypeColor(type: string): string {
  const c: Record<string, string> = {
    Terrestrial: '#4ade80', GasGiant: '#fb923c', IceWorld: '#7dd3fc',
    Desert: '#fbbf24', Ocean: '#38bdf8', Barren: '#9ca3af', SuperEarth: '#86efac',
  };
  return c[type] ?? '#9ca3af';
}
