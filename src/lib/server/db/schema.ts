import { sqliteTable, text, integer, real, index, uniqueIndex } from 'drizzle-orm/sqlite-core';

// ─────────────────────────────────────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────────────────────────────────────

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  username: text('username').notNull().unique(),
  password_hash: text('password_hash').notNull(),
  faction_name: text('faction_name').notNull(),
  faction_color: text('faction_color').notNull().default('#00ff88'),
  created_at: integer('created_at').notNull(), // unix ms
  total_research: real('total_research').notNull().default(0),
  total_industry: real('total_industry').notNull().default(0),
  score: real('score').notNull().default(0),
});

export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  user_id: integer('user_id').notNull().references(() => users.id),
  expires_at: integer('expires_at').notNull(), // unix ms
});

// ─────────────────────────────────────────────────────────────────────────────
// UNIVERSE
// ─────────────────────────────────────────────────────────────────────────────

export const stars = sqliteTable('stars', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().unique(),
  spectral_type: text('spectral_type').notNull(),
  mass: real('mass').notNull(),        // solar masses
  luminosity: real('luminosity').notNull(),    // solar luminosities
  radius: real('radius').notNull(),       // solar radii
  temperature: integer('temperature').notNull(), // Kelvin
  // Galactic Cartesian coords, Sol at (0,0,0), light-years
  x: real('x').notNull(),
  y: real('y').notNull(),
  z: real('z').notNull(),
  distance_from_sol: real('distance_from_sol').notNull(), // ly
  description: text('description').notNull(),
  fun_fact: text('fun_fact'),
}, (t) => [
  index('stars_distance_idx').on(t.distance_from_sol),
]);

export const planets = sqliteTable('planets', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  star_id: integer('star_id').notNull().references(() => stars.id),
  name: text('name').notNull(),
  type: text('type').notNull(), // Terrestrial|GasGiant|IceWorld|Desert|Ocean|Barren|SuperEarth
  mass: real('mass').notNull(),          // Earth masses
  radius: real('radius').notNull(),       // Earth radii
  orbital_period: real('orbital_period').notNull(), // Earth years
  // ── Game properties ──────────────────────────────────────
  livable_space: integer('livable_space').notNull(),   // max colony population
  base_resources: real('base_resources').notNull(),
  resource_regen_rate: real('resource_regen_rate').notNull(), // per game-hour
  pop_growth_multiplier: real('pop_growth_multiplier').notNull(), // fraction per hour
  distance_from_star: real('distance_from_star').notNull(), // AU (colonization cost factor)
  colonizable: integer('colonizable', { mode: 'boolean' }).notNull().default(true),
  description: text('description').notNull(),
}, (t) => [
  index('planets_star_idx').on(t.star_id),
]);

// ─────────────────────────────────────────────────────────────────────────────
// COLONIES
// ─────────────────────────────────────────────────────────────────────────────

export const colonies = sqliteTable('colonies', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  planet_id: integer('planet_id').notNull().references(() => planets.id).unique(),
  user_id: integer('user_id').notNull().references(() => users.id),
  population: real('population').notNull().default(10),
  // Allocations must sum ≤ 1; remainder is subsistence (food)
  industry_allocation: real('industry_allocation').notNull().default(0.3),
  research_allocation: real('research_allocation').notNull().default(0.3),
  resources: real('resources').notNull(),
  industry_points: real('industry_points').notNull().default(0),
  research_points: real('research_points').notNull().default(0),
  founded_at: integer('founded_at').notNull(),  // unix ms
  last_tick_at: integer('last_tick_at').notNull(), // unix ms
}, (t) => [
  index('colonies_user_idx').on(t.user_id),
  index('colonies_planet_idx').on(t.planet_id),
]);

// ─────────────────────────────────────────────────────────────────────────────
// TECH
// ─────────────────────────────────────────────────────────────────────────────

export const tech = sqliteTable('tech', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  user_id: integer('user_id').notNull().references(() => users.id),
  category: text('category').notNull(), // propulsion | ecology | industry
  level: integer('level').notNull().default(0),
  research_invested: real('research_invested').notNull().default(0),
  updated_at: integer('updated_at').notNull(),
}, (t) => [
  uniqueIndex('tech_user_cat_idx').on(t.user_id, t.category),
]);

// ─────────────────────────────────────────────────────────────────────────────
// TRANSFERS / INVASIONS
// ─────────────────────────────────────────────────────────────────────────────

export const transfers = sqliteTable('transfers', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  user_id: integer('user_id').notNull().references(() => users.id),
  from_colony_id: integer('from_colony_id').notNull().references(() => colonies.id),
  to_planet_id: integer('to_planet_id').notNull().references(() => planets.id),
  population: real('population').notNull(),
  industry_cost: real('industry_cost').notNull(),
  departure_time: integer('departure_time').notNull(), // unix ms
  arrival_time: integer('arrival_time').notNull(),   // unix ms
  status: text('status').notNull().default('in_flight'), // in_flight|arrived|cancelled
  is_invasion: integer('is_invasion', { mode: 'boolean' }).notNull().default(false),
}, (t) => [
  index('transfers_user_idx').on(t.user_id),
  index('transfers_status_idx').on(t.status),
]);
