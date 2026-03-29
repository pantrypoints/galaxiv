import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	return {
		user: locals.user ? {
			id: locals.user.id,
			username: locals.user.username,
			color: locals.user.color,
			home_star_id: locals.user.home_star_id
		} : null
	};
};
