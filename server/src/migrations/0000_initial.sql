CREATE TABLE IF NOT EXISTS `stores` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`address` text,
	`created_at` text DEFAULT "datetime('now')" NOT NULL
);

CREATE TABLE IF NOT EXISTS `products` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`store_id` integer NOT NULL,
	`name` text NOT NULL,
	`category` text NOT NULL,
	`price` real NOT NULL,
	`quantity` integer NOT NULL DEFAULT 0,
	`created_at` text DEFAULT "datetime('now')" NOT NULL,
	FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON UPDATE no action ON DELETE cascade
);

CREATE INDEX IF NOT EXISTS `products_store_id_idx` ON `products` (`store_id`);
CREATE INDEX IF NOT EXISTS `products_category_idx` ON `products` (`category`);
CREATE INDEX IF NOT EXISTS `products_price_idx` ON `products` (`price`);
