CREATE TABLE `activities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`itineraryDayId` int NOT NULL,
	`itineraryId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`type` enum('attraction','restaurant','hotel','transport','shopping','other') NOT NULL,
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`address` varchar(500),
	`city` varchar(255),
	`startTime` timestamp,
	`endTime` timestamp,
	`duration` int,
	`cost` decimal(10,2),
	`currency` varchar(3),
	`url` text,
	`phone` varchar(20),
	`email` varchar(255),
	`flightNumber` varchar(20),
	`confirmationCode` varchar(50),
	`bookingDetails` json,
	`image` text,
	`notes` text,
	`orderIndex` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `activities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `activity_comments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`activityId` int NOT NULL,
	`userId` int NOT NULL,
	`content` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `activity_comments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `collaborators` (
	`id` int AUTO_INCREMENT NOT NULL,
	`itineraryId` int NOT NULL,
	`userId` int NOT NULL,
	`role` enum('viewer','editor','owner') DEFAULT 'viewer',
	`invitedBy` int,
	`invitedAt` timestamp DEFAULT (now()),
	`acceptedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `collaborators_id` PRIMARY KEY(`id`),
	CONSTRAINT `collaborators_itinerary_user_idx` UNIQUE(`itineraryId`,`userId`)
);
--> statement-breakpoint
CREATE TABLE `curated_collections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`category` varchar(100),
	`destination` varchar(255),
	`duration` int,
	`thumbnail` text,
	`templateData` json,
	`featured` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `curated_collections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `itineraries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`startDate` timestamp NOT NULL,
	`endDate` timestamp NOT NULL,
	`destination` varchar(255),
	`isPublic` boolean DEFAULT false,
	`status` enum('draft','planning','confirmed','completed') DEFAULT 'draft',
	`thumbnail` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `itineraries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `itinerary_days` (
	`id` int AUTO_INCREMENT NOT NULL,
	`itineraryId` int NOT NULL,
	`dayNumber` int NOT NULL,
	`date` timestamp NOT NULL,
	`title` varchar(255),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `itinerary_days_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `parsing_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`itineraryId` int,
	`sourceType` enum('url','text','image','email') NOT NULL,
	`sourceContent` text,
	`extractedData` json,
	`success` boolean DEFAULT true,
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `parsing_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `recommendations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`latitude` decimal(10,8) NOT NULL,
	`longitude` decimal(11,8) NOT NULL,
	`type` enum('restaurant','attraction','shopping','cafe','nightlife','other') NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`rating` decimal(3,1),
	`reviewCount` int DEFAULT 0,
	`image` text,
	`url` text,
	`tags` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `recommendations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `shared_links` (
	`id` int AUTO_INCREMENT NOT NULL,
	`itineraryId` int NOT NULL,
	`createdBy` int NOT NULL,
	`token` varchar(64) NOT NULL,
	`accessType` enum('view','comment','edit') DEFAULT 'view',
	`expiresAt` timestamp,
	`maxViews` int,
	`viewCount` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `shared_links_id` PRIMARY KEY(`id`),
	CONSTRAINT `shared_links_token_unique` UNIQUE(`token`),
	CONSTRAINT `shared_links_token_idx` UNIQUE(`token`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `avatar` text;--> statement-breakpoint
CREATE INDEX `activities_itineraryDayId_idx` ON `activities` (`itineraryDayId`);--> statement-breakpoint
CREATE INDEX `activities_itineraryId_idx` ON `activities` (`itineraryId`);--> statement-breakpoint
CREATE INDEX `activities_type_idx` ON `activities` (`type`);--> statement-breakpoint
CREATE INDEX `activity_comments_activityId_idx` ON `activity_comments` (`activityId`);--> statement-breakpoint
CREATE INDEX `activity_comments_userId_idx` ON `activity_comments` (`userId`);--> statement-breakpoint
CREATE INDEX `collaborators_itineraryId_idx` ON `collaborators` (`itineraryId`);--> statement-breakpoint
CREATE INDEX `collaborators_userId_idx` ON `collaborators` (`userId`);--> statement-breakpoint
CREATE INDEX `curated_collections_category_idx` ON `curated_collections` (`category`);--> statement-breakpoint
CREATE INDEX `curated_collections_featured_idx` ON `curated_collections` (`featured`);--> statement-breakpoint
CREATE INDEX `itineraries_userId_idx` ON `itineraries` (`userId`);--> statement-breakpoint
CREATE INDEX `itineraries_status_idx` ON `itineraries` (`status`);--> statement-breakpoint
CREATE INDEX `itinerary_days_itineraryId_idx` ON `itinerary_days` (`itineraryId`);--> statement-breakpoint
CREATE INDEX `parsing_history_userId_idx` ON `parsing_history` (`userId`);--> statement-breakpoint
CREATE INDEX `parsing_history_itineraryId_idx` ON `parsing_history` (`itineraryId`);--> statement-breakpoint
CREATE INDEX `recommendations_location_idx` ON `recommendations` (`latitude`,`longitude`);--> statement-breakpoint
CREATE INDEX `recommendations_type_idx` ON `recommendations` (`type`);--> statement-breakpoint
CREATE INDEX `shared_links_itineraryId_idx` ON `shared_links` (`itineraryId`);