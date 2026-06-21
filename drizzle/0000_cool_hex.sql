CREATE TABLE `items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`age` int NOT NULL,
	`course` int NOT NULL,
	`email` varchar(255) NOT NULL,
	`image` varchar(255),
	CONSTRAINT `items_id` PRIMARY KEY(`id`)
);
