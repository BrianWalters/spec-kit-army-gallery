CREATE TABLE `units` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`movement` integer NOT NULL,
	`toughness` integer NOT NULL,
	`save` integer NOT NULL,
	`wounds` integer NOT NULL,
	`leadership` integer NOT NULL,
	`objective_control` integer NOT NULL,
	`invulnerability_save` integer,
	`description` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `units_slug_unique` ON `units` (`slug`);