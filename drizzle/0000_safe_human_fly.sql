CREATE TABLE `colonies` (
	`id` text PRIMARY KEY NOT NULL,
	`planet_id` text NOT NULL,
	`user_id` text NOT NULL,
	`population` real DEFAULT 1000 NOT NULL,
	`research_allocation` real DEFAULT 0.5 NOT NULL,
	`resources` real NOT NULL,
	`accumulated_research` real DEFAULT 0 NOT NULL,
	`accumulated_industry` real DEFAULT 0 NOT NULL,
	`last_updated` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`planet_id`) REFERENCES `planets`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `colonies_planet_id_unique` ON `colonies` (`planet_id`);--> statement-breakpoint
CREATE TABLE `planets` (
	`id` text PRIMARY KEY NOT NULL,
	`star_id` text NOT NULL,
	`name` text NOT NULL,
	`orbit_index` integer NOT NULL,
	`planet_type` text NOT NULL,
	`size` text NOT NULL,
	`livable_space` integer NOT NULL,
	`base_resources` integer NOT NULL,
	`resource_replenishment_rate` real NOT NULL,
	`population_growth_rate` real NOT NULL,
	`distance_from_star` real NOT NULL,
	`in_habitable_zone` integer DEFAULT false NOT NULL,
	`atmosphere` text,
	`description` text,
	FOREIGN KEY (`star_id`) REFERENCES `stars`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`expires_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `stars` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`spectral_type` text NOT NULL,
	`x` real NOT NULL,
	`y` real NOT NULL,
	`z` real NOT NULL,
	`mass` real NOT NULL,
	`luminosity` real NOT NULL,
	`temperature` integer NOT NULL,
	`distance` real NOT NULL,
	`radius` real NOT NULL,
	`constellation` text,
	`fact` text
);
--> statement-breakpoint
CREATE TABLE `tech` (
	`user_id` text PRIMARY KEY NOT NULL,
	`propulsion_level` integer DEFAULT 1 NOT NULL,
	`ecology_level` integer DEFAULT 1 NOT NULL,
	`industry_level` integer DEFAULT 1 NOT NULL,
	`research_points` real DEFAULT 0 NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `transfers` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`from_planet_id` text NOT NULL,
	`to_planet_id` text NOT NULL,
	`population` real NOT NULL,
	`industry_cost` real NOT NULL,
	`status` text DEFAULT 'in_transit' NOT NULL,
	`departure_time` integer NOT NULL,
	`arrival_time` integer NOT NULL,
	`is_invasion` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`username` text NOT NULL,
	`password_hash` text NOT NULL,
	`color` text DEFAULT '#00d4ff' NOT NULL,
	`home_star_id` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_username_unique` ON `users` (`username`);