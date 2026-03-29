import type { Colony, Planet, Tech, Transfer } from '$lib/db/schema';

// ─── Tech Multipliers ─────────────────────────────────────────────────────────

export function ecologyMultiplier(level: number) {
	return 1 + (level - 1) * 0.2; // +20% per level
}

export function industryMultiplier(level: number) {
	return 1 + (level - 1) * 0.25; // +25% per level
}

export function propulsionRange(level: number): number {
	// Light-years reachable for colonization
	const ranges = [0, 1, 6, 12, 20, 30, 45, 65, 90, 120, 200];
	return ranges[Math.min(level, 10)] ?? 200;
}

export function maxPopulation(planet: Planet, ecologyLevel: number): number {
	// Cap at 10,000,000 (10M). Min colony size is 1,000.
	return Math.min(planet.livable_space * ecologyMultiplier(ecologyLevel), 10_000_000);
}

// ─── Tech Upgrade Costs ───────────────────────────────────────────────────────

export function techUpgradeCost(category: 'propulsion' | 'ecology' | 'industry', currentLevel: number): number {
	const base = { propulsion: 100, ecology: 150, industry: 200 };
	return base[category] * Math.pow(2, currentLevel - 1);
}

// ─── Colony State Computation (Lazy Simulation) ───────────────────────────────
// Called whenever we need current colony state; advances time since last_updated

export interface ColonyTickResult {
	population: number;
	resources: number;
	accumulated_research: number;
	accumulated_industry: number;
	last_updated: number;
	starved: boolean; // true if colony died this tick
}

export function computeColonyTick(
	colony: Colony,
	planet: Planet,
	userTech: Tech,
	nowSeconds: number
): ColonyTickResult {
	const elapsed = Math.max(0, nowSeconds - colony.last_updated);
	const hours = elapsed / 3600;

	if (hours < 0.001) {
		// Less than ~3.6 seconds – no meaningful change
		return {
			population: colony.population,
			resources: colony.resources,
			accumulated_research: colony.accumulated_research,
			accumulated_industry: colony.accumulated_industry,
			last_updated: nowSeconds,
			starved: false
		};
	}

	const industryAlloc = 1 - colony.research_allocation;
	const indMult = industryMultiplier(userTech.industry_level);
	const ecoMult = ecologyMultiplier(userTech.ecology_level);
	const maxPop = maxPopulation(planet, userTech.ecology_level);

	// Resource dynamics
	const resourceGenerated = planet.resource_replenishment_rate * hours;
	const resourceConsumed = colony.population * hours * (1 + industryAlloc * 0.5 * indMult);
	let newResources = colony.resources + resourceGenerated - resourceConsumed;

	// Population dynamics
	let newPop = colony.population;
	let starved = false;

	if (newResources > 0) {
		const growthRate = planet.population_growth_rate * ecoMult;
		newPop = Math.min(colony.population * Math.pow(1 + growthRate, hours), maxPop);
		newPop = Math.max(newPop, 0);
	} else {
		// Starvation: lose 15% population per hour
		newPop = colony.population * Math.pow(0.85, hours);
		newResources = 0;
		if (newPop < 1000) {
			starved = true;
			newPop = 0;
		}
	}

	// Production
	const researchGained = colony.population * colony.research_allocation * hours;
	const industryGained = colony.population * industryAlloc * indMult * hours;

	return {
		population: newPop,
		resources: newResources,
		accumulated_research: colony.accumulated_research + researchGained,
		accumulated_industry: colony.accumulated_industry + industryGained,
		last_updated: nowSeconds,
		starved
	};
}

// ─── Colonization ─────────────────────────────────────────────────────────────

export function colonizationCost(
	planet: Planet,
	originStar: { x: number; y: number; z: number },
	targetStar: { x: number; y: number; z: number }
): number {
	const dx = targetStar.x - originStar.x;
	const dy = targetStar.y - originStar.y;
	const dz = targetStar.z - originStar.z;
	const starDist = Math.sqrt(dx * dx + dy * dy + dz * dz); // light-years

	const sizeFactors: Record<string, number> = {
		tiny: 0.5,
		small: 1.0,
		medium: 2.0,
		large: 3.5,
		giant: 6.0
	};
	const sizeFactor = sizeFactors[planet.size] ?? 2.0;
	const distanceFactor = 1 + starDist * 0.1;

	return Math.round(planet.livable_space * sizeFactor * distanceFactor * 0.05);
}

// ─── Transfer Cost & Travel Time ─────────────────────────────────────────────

export function transferCost(
	fromStar: { x: number; y: number; z: number },
	toStar: { x: number; y: number; z: number },
	population: number,
	propulsionLevel: number
): { industryCost: number; travelTimeSeconds: number } {
	const dx = toStar.x - fromStar.x;
	const dy = toStar.y - fromStar.y;
	const dz = toStar.z - fromStar.z;
	const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

	const isSameSystem = dist < 0.1;
	const speedFactor = propulsionLevel; // higher = faster

	// Travel time: same system = 5 min, nearby = hours, far = days (compressed for gameplay)
	let travelTimeSeconds: number;
	if (isSameSystem) {
		travelTimeSeconds = 300; // 5 minutes within same star system
	} else {
		// Base: 1 hour per light-year, divided by speed factor
		travelTimeSeconds = Math.round((dist * 3600) / speedFactor);
		travelTimeSeconds = Math.min(travelTimeSeconds, 86400 * 3); // cap at 3 game-days
	}

	// Industry cost scales with distance and population
	const industryCost = Math.round(population * (1 + dist * 0.05) * 0.1);

	return { industryCost, travelTimeSeconds };
}

// ─── Planet Generation ────────────────────────────────────────────────────────

// Deterministic seeded PRNG (mulberry32)
function seededPRNG(seed: number) {
	let s = seed;
	return () => {
		s |= 0;
		s = (s + 0x9e3779b9) | 0;
		let t = s ^ (s >>> 16);
		t = Math.imul(t, 0x21f0aaad);
		t ^= t >>> 15;
		t = Math.imul(t, 0x735a2d97);
		t ^= t >>> 15;
		return (t >>> 0) / 4294967296;
	};
}

function strHash(str: string): number {
	let h = 0;
	for (let i = 0; i < str.length; i++) {
		h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
	}
	return Math.abs(h);
}

export interface GeneratedPlanet {
	id: string;
	star_id: string;
	name: string;
	orbit_index: number;
	planet_type: string;
	size: string;
	livable_space: number;
	base_resources: number;
	resource_replenishment_rate: number;
	population_growth_rate: number;
	distance_from_star: number;
	in_habitable_zone: boolean;
	atmosphere: string;
	description: string;
}

const PLANET_TYPES = ['rocky', 'desert', 'oceanic', 'volcanic', 'ice', 'gas', 'barren'];
const SIZES = ['tiny', 'small', 'medium', 'large', 'giant'];
const ATMOSPHERE_TYPES = [
	'Thin CO₂', 'Dense N₂', 'O₂-N₂ breathable', 'Methane-rich', 'Sulfuric clouds',
	'Hydrogen-helium', 'Trace argon', 'Thick CO₂', 'None', 'Nitrogen-oxygen'
];

const PLANET_DESCRIPTIONS: Record<string, string[]> = {
	rocky: [
		'A terrestrial world of iron silicate plains and ancient craters.',
		'Geologically active with tectonic plates and volcanic mountain ranges.',
		'Dense metallic core generating a protective magnetic field.'
	],
	desert: [
		'Endless dunes of silica sand swept by global dust storms.',
		'Ancient river channels hint at a wetter past billion years ago.',
		'Subsurface water ice reserves may support a future biosphere.'
	],
	oceanic: [
		'A water world with no exposed land, oceans hundreds of kilometers deep.',
		'Vast hydrothermal vent systems on the ocean floor teem with complex chemistry.',
		'Permanent cloud cover reflects most starlight, keeping temperatures moderate.'
	],
	volcanic: [
		'Constant volcanic eruptions reshape the surface every thousand years.',
		'Sulfur dioxide plumes visible from orbit; surface temperatures exceed 500K.',
		'Rich mineral deposits formed by millennia of geological activity.'
	],
	ice: [
		'A frozen world where temperatures plunge to -150°C at the poles.',
		'Subsurface ocean may exist beneath the global ice shell.',
		'Nitrogen ice geysers erupt from the surface in spectacular plumes.'
	],
	gas: [
		'A gas giant with swirling ammonia storms the size of continents.',
		'Powerful magnetosphere and dozens of diverse moons orbit this colossus.',
		'While uncolonizable on the surface, its moons may host liquid water.'
	],
	barren: [
		'A desolate airless world bombarded by cosmic rays and meteorites.',
		'Ancient impact basins preserve a record of the early solar system.',
		'Despite its harshness, its low gravity makes it ideal for industrial extraction.'
	]
};

export function generatePlanetsForStar(starId: string, starName: string, luminosity: number): GeneratedPlanet[] {
	const rng = seededPRNG(strHash(starId));
	const numPlanets = Math.floor(rng() * 5) + 2; // 2–6 planets

	const { inner: hzInner, outer: hzOuter } = { inner: Math.sqrt(luminosity / 1.1), outer: Math.sqrt(luminosity / 0.53) };

	const planets: GeneratedPlanet[] = [];

	for (let i = 0; i < numPlanets; i++) {
		const orbitDist = 0.1 * Math.pow(2.5, i) * (0.8 + rng() * 0.4); // AU
		const inHz = orbitDist >= hzInner && orbitDist <= hzOuter;

		const typeIndex = Math.floor(rng() * PLANET_TYPES.length);
		let planetType = PLANET_TYPES[typeIndex];

		// Bias planet type by orbit position
		if (orbitDist < 0.3) planetType = rng() > 0.5 ? 'volcanic' : 'rocky';
		else if (orbitDist > 5) planetType = rng() > 0.4 ? 'gas' : 'ice';
		else if (inHz && rng() > 0.4) planetType = rng() > 0.5 ? 'oceanic' : 'rocky';

		const sizeIndex = Math.floor(rng() * SIZES.length);
		const size = planetType === 'gas' ? (rng() > 0.5 ? 'giant' : 'large') : SIZES[sizeIndex];

		// Livable space based on size and type
		const livableBase: Record<string, number> = {
			tiny: 500, small: 2000, medium: 8000, large: 25000, giant: 50
		};
		let livable = Math.round(livableBase[size] * (0.7 + rng() * 0.6));
		if (planetType === 'gas') livable = Math.round(livable * 0.01); // nearly unlivable surface
		if (inHz) livable = Math.round(livable * 1.5);

		const resourceBase: Record<string, number> = {
			tiny: 1000, small: 5000, medium: 20000, large: 80000, giant: 200000
		};
		const resources = Math.round(resourceBase[size] * (0.5 + rng() * 1.0));

		// Resource replenishment (per hour)
		const baseReplenish = resources * 0.002 * (0.5 + rng() * 1.0);
		const replenishRate = inHz ? baseReplenish * 1.4 : baseReplenish;

		// Population growth rate (per hour fraction)
		const growthBase = inHz ? 0.008 : 0.003;
		const growthRate = growthBase * (0.5 + rng() * 1.0) * (planetType === 'gas' ? 0.1 : 1);

		const atmIndex = Math.floor(rng() * ATMOSPHERE_TYPES.length);
		const atmosphere = planetType === 'gas'
			? 'Hydrogen-helium'
			: inHz && rng() > 0.6 ? 'O₂-N₂ breathable' : ATMOSPHERE_TYPES[atmIndex];

		const descOptions = PLANET_DESCRIPTIONS[planetType] ?? PLANET_DESCRIPTIONS['barren'];
		const desc = descOptions[Math.floor(rng() * descOptions.length)];

		const romanNumerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
		const planetName = `${starName} ${romanNumerals[i]}`;

		planets.push({
			id: `${starId}-p${i}`,
			star_id: starId,
			name: planetName,
			orbit_index: i,
			planet_type: planetType,
			size,
			livable_space: livable,
			base_resources: resources,
			resource_replenishment_rate: replenishRate,
			population_growth_rate: growthRate,
			distance_from_star: parseFloat(orbitDist.toFixed(3)),
			in_habitable_zone: inHz,
			atmosphere,
			description: desc
		});
	}

	return planets;
}

// ─── Leaderboard Scoring ──────────────────────────────────────────────────────

export function calculateScore(params: {
	totalPopulation: number;
	numColonies: number;
	researchPoints: number;
	techLevels: number;
}): number {
	return Math.round(
		params.totalPopulation * 0.1 +
		params.numColonies * 1000 +
		params.researchPoints * 0.5 +
		params.techLevels * 500
	);
}
