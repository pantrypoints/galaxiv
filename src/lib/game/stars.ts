// Real nearby star data for Galaxiv
// Positions in light-years from Sol (galactic X,Y,Z)
// Data sourced from HYG Star Database and NASA/ESA catalogs

export interface StarData {
	id: string;
	name: string;
	spectral_type: string;
	x: number;
	y: number;
	z: number;
	mass: number;       // solar masses
	luminosity: number; // solar luminosities
	temperature: number; // Kelvin
	distance: number;   // light-years from Sol
	radius: number;     // solar radii
	constellation: string;
	fact: string;
}

export const REAL_STARS: StarData[] = [
	{
		id: 'sol',
		name: 'Sol',
		spectral_type: 'G2V',
		x: 0, y: 0, z: 0,
		mass: 1.0, luminosity: 1.0, temperature: 5778, distance: 0, radius: 1.0,
		constellation: 'N/A',
		fact: 'Our Sun is a middle-aged yellow dwarf at the center of our solar system. It contains 99.86% of all mass in the solar system and has been fusing hydrogen for ~4.6 billion years.'
	},
	{
		id: 'proxima-cen',
		name: 'Proxima Centauri',
		spectral_type: 'M5Ve',
		x: -1.56, y: 3.72, z: -0.05,
		mass: 0.123, luminosity: 0.00155, temperature: 3042, distance: 4.24, radius: 0.154,
		constellation: 'Centaurus',
		fact: 'The closest star to Sol at 4.24 light-years. A red dwarf prone to powerful flares. Proxima b is a confirmed exoplanet in its habitable zone, though stellar flares may challenge life. One orbit around Alpha Centauri AB takes ~500,000 years.'
	},
	{
		id: 'alpha-cen-a',
		name: 'Alpha Centauri A',
		spectral_type: 'G2V',
		x: -1.58, y: 3.73, z: -0.04,
		mass: 1.1, luminosity: 1.519, temperature: 5790, distance: 4.37, radius: 1.22,
		constellation: 'Centaurus',
		fact: 'Alpha Centauri A is the brightest component of the nearest star system. Nearly a twin of our Sun, it\'s slightly larger and older at ~5 billion years. It forms a binary with Alpha Cen B, orbiting their common center every 79.9 years.'
	},
	{
		id: 'alpha-cen-b',
		name: 'Alpha Centauri B',
		spectral_type: 'K1V',
		x: -1.57, y: 3.74, z: -0.04,
		mass: 0.907, luminosity: 0.445, temperature: 5260, distance: 4.37, radius: 0.863,
		constellation: 'Centaurus',
		fact: 'A cooler orange dwarf companion to Alpha Cen A. The two stars orbit each other at distances ranging from 11 to 36 AU—similar to the inner solar system to Saturn\'s orbit. Their gravity may disrupt planetary orbits beyond ~3 AU.'
	},
	{
		id: 'barnards-star',
		name: "Barnard's Star",
		spectral_type: 'M4Ve',
		x: -0.06, y: -5.93, z: 0.47,
		mass: 0.144, luminosity: 0.00035, temperature: 3134, distance: 5.96, radius: 0.196,
		constellation: 'Ophiuchus',
		fact: 'Has the highest proper motion of any known star—it moves 10.3 arcseconds per year across the sky. In ~10,000 years it will become our nearest stellar neighbor. A confirmed super-Earth candidate (Barnard\'s Star b) orbits in its habitable zone.'
	},
	{
		id: 'wolf-359',
		name: 'Wolf 359',
		spectral_type: 'M6Ve',
		x: -7.25, y: 2.19, z: 1.78,
		mass: 0.09, luminosity: 0.000091, temperature: 2800, distance: 7.86, radius: 0.16,
		constellation: 'Leo',
		fact: 'One of the faintest and smallest stars known—barely above the hydrogen-fusing minimum mass. Famous to Star Trek fans as the site of the Battle of Wolf 359. Its dim glow emits mostly infrared radiation, invisible to the naked eye.'
	},
	{
		id: 'lalande-21185',
		name: 'Lalande 21185',
		spectral_type: 'M2V',
		x: -7.27, y: 3.75, z: 2.33,
		mass: 0.46, luminosity: 0.0255, temperature: 3828, distance: 8.31, radius: 0.393,
		constellation: 'Ursa Major',
		fact: 'One of the nearest red dwarfs and the brightest red dwarf in the Northern Hemisphere (visible only through telescopes). Candidate exoplanets have been proposed but not confirmed. Stars like this may host liquid water worlds deep in their long habitable zone.'
	},
	{
		id: 'sirius-a',
		name: 'Sirius A',
		spectral_type: 'A1V',
		x: -3.87, y: -7.56, z: -2.07,
		mass: 2.063, luminosity: 25.4, temperature: 9940, distance: 8.58, radius: 1.711,
		constellation: 'Canis Major',
		fact: 'The brightest star in Earth\'s night sky. Its intense blue-white light is 25 times more luminous than the Sun. Ancient Egyptians used its heliacal rising to predict the Nile\'s annual flood. Sirius means "glowing" or "scorching" in ancient Greek.'
	},
	{
		id: 'sirius-b',
		name: 'Sirius B',
		spectral_type: 'DA2',
		x: -3.87, y: -7.56, z: -2.07,
		mass: 0.978, luminosity: 0.0026, temperature: 25200, distance: 8.58, radius: 0.0084,
		constellation: 'Canis Major',
		fact: 'A white dwarf—the dead remnant of a once-massive star. Despite being Earth-sized, it packs nearly a solar mass of material. A teaspoon of its matter would weigh 5 tons on Earth. It orbits Sirius A every 50.1 years.'
	},
	{
		id: 'epsilon-eridani',
		name: 'Epsilon Eridani',
		spectral_type: 'K2V',
		x: 6.58, y: -7.87, z: -0.81,
		mass: 0.82, luminosity: 0.34, temperature: 5084, distance: 10.52, radius: 0.735,
		constellation: 'Eridanus',
		fact: 'One of the youngest and nearest Sun-like stars, only 800 million years old. Hosts an asteroid belt and possibly planets. Featured in many sci-fi stories as a target for colonization. Its youth means intense stellar wind and frequent flares—a challenging but promising system.'
	},
	{
		id: 'tau-ceti',
		name: 'Tau Ceti',
		spectral_type: 'G8.5V',
		x: 10.53, y: -5.26, z: -1.52,
		mass: 0.783, luminosity: 0.52, temperature: 5344, distance: 11.89, radius: 0.793,
		constellation: 'Cetus',
		fact: 'One of the most Earth-like stars in composition and size. Has a massive debris disk suggesting heavy bombardment. Five candidate exoplanets include two in the habitable zone: Tau Ceti e and f. First target of Frank Drake\'s Project Ozma SETI search in 1960.'
	},
	{
		id: '61-cygni-a',
		name: '61 Cygni A',
		spectral_type: 'K5V',
		x: -9.76, y: 6.07, z: 3.63,
		mass: 0.69, luminosity: 0.153, temperature: 4526, distance: 11.41, radius: 0.665,
		constellation: 'Cygnus',
		fact: 'First star (other than the Sun) to have its distance measured by parallax, by Friedrich Bessel in 1838. Its high proper motion earned it the nickname "the Flying Star." Forms a wide binary with 61 Cygni B, orbiting each other every 678 years.'
	},
	{
		id: '61-cygni-b',
		name: '61 Cygni B',
		spectral_type: 'K7V',
		x: -9.77, y: 6.08, z: 3.63,
		mass: 0.63, luminosity: 0.085, temperature: 4077, distance: 11.41, radius: 0.595,
		constellation: 'Cygnus',
		fact: 'The companion to 61 Cygni A. Slightly smaller, cooler, and dimmer than its companion. The pair demonstrated for the first time that stars are objects at immense distances, revolutionizing our understanding of the cosmos\' scale.'
	},
	{
		id: 'procyon-a',
		name: 'Procyon A',
		spectral_type: 'F5IV-V',
		x: -5.17, y: -10.32, z: 0.23,
		mass: 1.499, luminosity: 6.93, temperature: 6530, distance: 11.46, radius: 2.048,
		constellation: 'Canis Minor',
		fact: 'The 8th brightest star in Earth\'s night sky. Its name means "before the dog" in Greek, as it rises before Sirius, the Dog Star. Currently sub-giant phase—it\'s beginning to exhaust its hydrogen fuel. Its white dwarf companion takes 41 years to orbit.'
	},
	{
		id: 'epsilon-indi-a',
		name: 'Epsilon Indi A',
		spectral_type: 'K5Ve',
		x: 3.34, y: -8.75, z: -7.30,
		mass: 0.762, luminosity: 0.22, temperature: 4280, distance: 11.83, radius: 0.732,
		constellation: 'Indus',
		fact: 'Hosts the nearest known brown dwarf companions—Epsilon Indi Ba and Bb, a pair of orbiting brown dwarfs ~1500 AU away. One of the most studied nearby K-dwarf stars for exoplanet searches. Featured in The Hitchhiker\'s Guide to the Galaxy as a candidate for life.'
	},
	{
		id: 'altair',
		name: 'Altair',
		spectral_type: 'A7V',
		x: 10.3, y: 12.1, z: 4.5,
		mass: 1.86, luminosity: 10.6, temperature: 7550, distance: 16.73, radius: 1.63,
		constellation: 'Aquila',
		fact: 'Rotates so fast (once every 9 hours vs. 25 days for the Sun) that it bulges at its equator—its equatorial diameter is 20% larger than its polar diameter. The flattening has been directly imaged by interferometry. One of the three stars of the "Summer Triangle."'
	},
	{
		id: 'vega',
		name: 'Vega',
		spectral_type: 'A0Va',
		x: 9.4, y: 17.5, z: 19.7,
		mass: 2.135, luminosity: 40.12, temperature: 9602, distance: 25.04, radius: 2.362,
		constellation: 'Lyra',
		fact: 'Standard reference star for astronomical photometry—magnitude 0.0. Was Earth\'s pole star 12,000 years ago and will be again in ~14,000 years due to precession. Its debris disk was first evidence of planet-forming material around another star (1983, IRAS). Featured in Contact as the source of an alien signal.'
	},
	{
		id: 'fomalhaut',
		name: 'Fomalhaut',
		spectral_type: 'A3Va',
		x: 7.7, y: -24.1, z: -3.0,
		mass: 1.92, luminosity: 16.63, temperature: 8590, distance: 25.13, radius: 1.842,
		constellation: 'Piscis Austrinus',
		fact: 'Surrounded by a ring of dust with a sharp inner edge that suggests a planet sculpting it. Fomalhaut b was the first exoplanet candidate to be directly imaged in visible light (Hubble, 2008), though it may be an expanding dust cloud from a planetary collision rather than a true planet.'
	},
	{
		id: 'pollux',
		name: 'Pollux',
		spectral_type: 'K0IIIb',
		x: 30.3, y: -18.6, z: 7.8,
		mass: 1.91, luminosity: 32.7, temperature: 4865, distance: 33.78, radius: 9.06,
		constellation: 'Gemini',
		fact: 'The nearest giant star to Earth and the brightest star in Gemini. Host to confirmed exoplanet Pollux b (also named Thestias), a hot Jupiter 2.3 times the mass of Jupiter. One of the mythological Gemini twins—the "immortal" one whose twin Castor was mortal.'
	},
	{
		id: 'arcturus',
		name: 'Arcturus',
		spectral_type: 'K1.5IIIFe',
		x: -22.2, y: 5.4, z: 31.1,
		mass: 1.08, luminosity: 170, temperature: 4286, distance: 36.7, radius: 25.4,
		constellation: 'Boötes',
		fact: 'The brightest star in the Northern Celestial Hemisphere and 4th brightest overall. A red giant on its way to becoming a planetary nebula. Its light powered the 1933 Chicago World\'s Fair opening ceremony. Arcturus travels at unusually high speed through the galaxy—a possible remnant of an ancient accreted dwarf galaxy.'
	},
	{
		id: 'aldebaran',
		name: 'Aldebaran',
		spectral_type: 'K5+III',
		x: -47.8, y: -34.1, z: 14.7,
		mass: 1.16, luminosity: 439, temperature: 3910, distance: 65.3, radius: 44.2,
		constellation: 'Taurus',
		fact: 'A red giant 44 times the size of our Sun—if placed at its center, it would engulf Mercury. Its Arabic name means "the Follower" as it appears to follow the Pleiades across the sky. Aldebaran is the eye of Taurus the Bull. Pioneer 10 spacecraft is traveling in its direction but won\'t arrive for 2 million years.'
	},
	{
		id: 'rigel',
		name: 'Rigel',
		spectral_type: 'B8Ia',
		x: -250, y: -130, z: -810,
		mass: 21, luminosity: 120000, temperature: 12000, distance: 860, radius: 78.9,
		constellation: 'Orion',
		fact: 'One of the most luminous stars in the Milky Way—100,000+ times the Sun\'s output. A blue supergiant destined to explode as a supernova in ~8 million years. Despite being 860 light-years away, it\'s the 7th brightest star visible from Earth. Its left foot in Orion represents a hunter of cosmic scale.'
	},
	{
		id: 'betelgeuse',
		name: 'Betelgeuse',
		spectral_type: 'M1-2Ia',
		x: -220, y: -112, z: -93,
		mass: 11.6, luminosity: 126000, temperature: 3500, distance: 700, radius: 887,
		constellation: 'Orion',
		fact: 'A red supergiant so enormous that if placed at the Sun\'s position, it would extend past Jupiter\'s orbit. Expected to explode as a spectacular supernova sometime in the next 100,000 years, potentially visible in daylight. The Great Dimming of 2019–2020 may have been caused by a mass ejection that formed a dust cloud.'
	},
	{
		id: 'deneb',
		name: 'Deneb',
		spectral_type: 'A2Ia',
		x: -1163, y: 1490, z: 690,
		mass: 19, luminosity: 200000, temperature: 8525, distance: 2615, radius: 203,
		constellation: 'Cygnus',
		fact: 'If Deneb replaced our Sun, it would illuminate Earth like 40 full moons at noon. One of the most intrinsically luminous stars known. Its exact distance is uncertain—estimates range from 1,400 to 3,000 light-years. One of the three stars of the Summer Triangle, marking the tail of Cygnus the Swan.'
	}
];

// Spectral type to color mapping (accurate astronomical colors)
export const SPECTRAL_COLORS: Record<string, string> = {
	O: '#9bb0ff',
	B: '#aabfff',
	A: '#cad7ff',
	F: '#f8f7ff',
	G: '#fff4e0',
	K: '#ffcc99',
	M: '#ff7744',
	D: '#b0c8ff', // white dwarf
	L: '#ff3300',
	T: '#993300'
};

export function getSpectralColor(spectralType: string): string {
	const firstChar = spectralType[0].toUpperCase();
	return SPECTRAL_COLORS[firstChar] ?? '#ffffff';
}

export function getSpectralClass(spectralType: string): string {
	const map: Record<string, string> = {
		O: 'Blue supergiant',
		B: 'Blue-white giant',
		A: 'White/blue-white star',
		F: 'Yellow-white star',
		G: 'Yellow dwarf',
		K: 'Orange dwarf',
		M: 'Red dwarf',
		D: 'White dwarf',
		L: 'Brown dwarf',
		T: 'Methane dwarf'
	};
	return map[spectralType[0].toUpperCase()] ?? 'Unknown type';
}

// Calculate habitable zone inner/outer radii in AU
export function habitableZone(luminosity: number): { inner: number; outer: number } {
	return {
		inner: Math.sqrt(luminosity / 1.1),
		outer: Math.sqrt(luminosity / 0.53)
	};
}

// ─── Nearest star graph ───────────────────────────────────────────────────────
// Returns the 2 nearest stars to a given star id (sorted by distance)
export function getNearestStars(starId: string, allStars: { id: string; x: number; y: number; z: number }[]): string[] {
	const star = allStars.find(s => s.id === starId);
	if (!star) return [];
	return allStars
		.filter(s => s.id !== starId)
		.map(s => ({
			id: s.id,
			dist: Math.sqrt((s.x - star.x) ** 2 + (s.y - star.y) ** 2 + (s.z - star.z) ** 2)
		}))
		.sort((a, b) => a.dist - b.dist)
		.slice(0, 2)
		.map(s => s.id);
}

// Returns true if toStarId is one of the 2 nearest neighbors of fromStarId
export function areNeighborStars(
	fromStarId: string,
	toStarId: string,
	allStars: { id: string; x: number; y: number; z: number }[]
): boolean {
	if (fromStarId === toStarId) return true; // same system always ok
	return getNearestStars(fromStarId, allStars).includes(toStarId);
}

// Find an unoccupied star for a new player (no colonies anywhere in that system)
export function findFreeHomeStar(
	allStars: { id: string; x: number; y: number; z: number; name: string }[],
	occupiedStarIds: string[]
): string | null {
	const free = allStars.filter(s => !occupiedStarIds.includes(s.id));
	if (free.length === 0) return null;
	// Pick a random free star
	return free[Math.floor(Math.random() * free.length)].id;
}
