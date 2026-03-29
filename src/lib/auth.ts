// Uses Web Crypto API (available in Cloudflare Workers and modern browsers)

export async function hashPassword(password: string): Promise<string> {
	const encoder = new TextEncoder();
	const data = encoder.encode(password);
	const hashBuffer = await crypto.subtle.digest('SHA-256', data);
	const hashArray = Array.from(new Uint8Array(hashBuffer));
	return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
	const computed = await hashPassword(password);
	return computed === hash;
}

export function generateId(): string {
	const bytes = new Uint8Array(16);
	crypto.getRandomValues(bytes);
	return Array.from(bytes)
		.map((b) => b.toString(16).padStart(2, '0'))
		.join('');
}

export function generateSessionToken(): string {
	const bytes = new Uint8Array(32);
	crypto.getRandomValues(bytes);
	return Array.from(bytes)
		.map((b) => b.toString(16).padStart(2, '0'))
		.join('');
}

// Random faction colors
export const FACTION_COLORS = [
	'#00d4ff', // cyan
	'#a855f7', // purple
	'#22c55e', // green
	'#f59e0b', // amber
	'#ef4444', // red
	'#ec4899', // pink
	'#14b8a6', // teal
	'#f97316', // orange
	'#8b5cf6', // violet
	'#06b6d4'  // sky
];

export function randomFactionColor(): string {
	return FACTION_COLORS[Math.floor(Math.random() * FACTION_COLORS.length)];
}
