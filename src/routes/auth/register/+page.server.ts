import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { users, tech } from '$lib/db/schema';
import { eq } from 'drizzle-orm';
import { hashPassword, generateId, randomFactionColor } from '$lib/auth';
import { seedDatabase } from '$lib/game/seed';

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.user) throw redirect(302, '/game');
	return {};
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		const form = await request.formData();
		const username = String(form.get('username') ?? '').trim();
		const password = String(form.get('password') ?? '');
		const confirm = String(form.get('confirm') ?? '');
		if (!username || !password) return fail(400, { error: 'All fields required' });
		if (username.length < 3 || username.length > 20) return fail(400, { error: 'Username must be 3-20 characters' });
		if (!/^[a-zA-Z0-9_-]+$/.test(username)) return fail(400, { error: 'Username: letters, numbers, _ and - only' });
		if (password.length < 6) return fail(400, { error: 'Password must be at least 6 characters' });
		if (password !== confirm) return fail(400, { error: 'Passwords do not match' });
		const existing = await locals.db.select().from(users).where(eq(users.username, username)).get();
		if (existing) return fail(409, { error: 'Commander ID already taken' });
		await seedDatabase(locals.db);
		const userId = generateId();
		const passwordHash = await hashPassword(password);
		const color = randomFactionColor();
		await locals.db.insert(users).values({ id: userId, username, password_hash: passwordHash, color });
		await locals.db.insert(tech).values({ user_id: userId, propulsion_level: 1, ecology_level: 1, industry_level: 1, research_points: 0 });
		throw redirect(302, '/auth/login?registered=1');
	}
};
