CREATE TABLE `quest` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`category` text NOT NULL,
	`status` text DEFAULT 'done' NOT NULL,
	`date` text,
	`location` text,
	`description` text,
	`image` text,
	`credential` text,
	`stat_value` text,
	`stat_label` text,
	`order` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
