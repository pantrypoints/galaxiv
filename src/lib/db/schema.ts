import { sql } from 'drizzle-orm';
import { integer, text, real, sqliteTable } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
	id: text('id').primaryKey(),
	username: text('username').notNull().unique(),
	password_hash: text('password_hash').notNull(),
	color: text('color').notNull().default('#00d4ff'),
	home_star_id: text('home_star_id'), // assigned on first colony
	created_at: integer('created_at').notNull().default(sql`(unixepoch())`)
});

export const sessions = sqliteTable('sessions', {
	id: text('id').primaryKey(),
	user_id: text('user_id')
		.notNull()
		.references(() => users.id),
	expires_at: integer('expires_at').notNull()
});

export const stars = sqliteTable('stars', {
	id: text('id').primaryKey(),
	name: text('name').notNull(),
	spectral_type: text('spectral_type').notNull(),
	x: real('x').notNull(), // light-years from Sol
	y: real('y').notNull(),
	z: real('z').notNull(),
	mass: real('mass').notNull(), // solar masses
	luminosity: real('luminosity').notNull(), // solar luminosities
	temperature: integer('temperature').notNull(), // Kelvin
	distance: real('distance').notNull(), // light-years from Sol
	radius: real('radius').notNull(), // solar radii
	constellation: text('constellation'),
	fact: text('fact') // educational fact about this star
});

export const planets = sqliteTable('planets', {
	id: text('id').primaryKey(),
	star_id: text('star_id')
		.notNull()
		.references(() => stars.id),
	name: text('name').notNull(),
	orbit_index: integer('orbit_index').notNull(),
	planet_type: text('planet_type').notNull(), // rocky, gas, ice, volcanic, oceanic, desert, barren
	size: text('size').notNull(), // tiny, small, medium, large, giant
	livable_space: integer('livable_space').notNull(), // max base population
	base_resources: integer('base_resources').notNull(),
	resource_replenishment_rate: real('resource_replenishment_rate').notNull(), // per hour
	population_growth_rate: real('population_growth_rate').notNull(), // fraction per hour
	distance_from_star: real('distance_from_star').notNull(), // AU
	in_habitable_zone: integer('in_habitable_zone', { mode: 'boolean' }).notNull().default(false),
	atmosphere: text('atmosphere'),
	description: text('description')
});

export const colonies = sqliteTable('colonies', {
	id: text('id').primaryKey(),
	planet_id: text('planet_id')
		.notNull()
		.unique()
		.references(() => planets.id),
	user_id: text('user_id')
		.notNull()
		.references(() => users.id),
	population: real('population').notNull().default(1000),
	research_allocation: real('research_allocation').notNull().default(0.5), // 0–1
	resources: real('resources').notNull(),
	accumulated_research: real('accumulated_research').notNull().default(0),
	accumulated_industry: real('accumulated_industry').notNull().default(0),
	last_updated: integer('last_updated').notNull().default(sql`(unixepoch())`)
});

export const tech = sqliteTable('tech', {
	user_id: text('user_id')
		.primaryKey()
		.references(() => users.id),
	propulsion_level: integer('propulsion_level').notNull().default(1),
	ecology_level: integer('ecology_level').notNull().default(1),
	industry_level: integer('industry_level').notNull().default(1),
	research_points: real('research_points').notNull().default(0)
});

export const transfers = sqliteTable('transfers', {
	id: text('id').primaryKey(),
	user_id: text('user_id')
		.notNull()
		.references(() => users.id),
	from_planet_id: text('from_planet_id').notNull(),
	to_planet_id: text('to_planet_id').notNull(),
	population: real('population').notNull(),
	industry_cost: real('industry_cost').notNull(),
	status: text('status').notNull().default('in_transit'), // in_transit | arrived | failed
	departure_time: integer('departure_time').notNull(),
	arrival_time: integer('arrival_time').notNull(),
	is_invasion: integer('is_invasion', { mode: 'boolean' }).notNull().default(false)
});

export type User = typeof users.$inferSelect;
export type Star = typeof stars.$inferSelect;
export type Planet = typeof planets.$inferSelect;
export type Colony = typeof colonies.$inferSelect;
export type Tech = typeof tech.$inferSelect;
export type Transfer = typeof transfers.$inferSelect;
