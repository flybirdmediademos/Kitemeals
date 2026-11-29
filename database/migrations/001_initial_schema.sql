-- Kite Meals - Migration 001: Initial Schema
-- Warangal, Telangana - Food Delivery Platform

CREATE TABLE IF NOT EXISTS `system_settings` (
    `key_name` VARCHAR(100) PRIMARY KEY,
    `value` LONGTEXT NOT NULL,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `delivery_zones` (
    `id` VARCHAR(50) PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL,
    `pincodes` TEXT,
    `delivery_fee` INT DEFAULT 30,
    `is_active` TINYINT(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `banners` (
    `id` VARCHAR(50) PRIMARY KEY,
    `title` VARCHAR(255) NOT NULL,
    `subtitle` VARCHAR(255),
    `image_url` TEXT,
    `cta_link` VARCHAR(255),
    `cta_text` VARCHAR(100),
    `badge` VARCHAR(100),
    `bg_gradient` VARCHAR(255),
    `is_active` TINYINT(1) DEFAULT 1,
    `raw_json` LONGTEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `coupons` (
    `id` VARCHAR(50) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `discount_percent` INT DEFAULT 0,
    `discount_amount` INT DEFAULT 0,
    `max_discount` INT DEFAULT 0,
    `min_order_value` INT DEFAULT 0,
    `description` TEXT,
    `is_active` TINYINT(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `users` (
    `id` VARCHAR(50) PRIMARY KEY,
    `name` VARCHAR(150) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `phone` VARCHAR(50),
    `password_hash` VARCHAR(255),
    `role` VARCHAR(50) DEFAULT 'customer',
    `status` VARCHAR(50) DEFAULT 'active',
    `addresses` LONGTEXT,
    `created_at` VARCHAR(50),
    INDEX idx_email (`email`),
    INDEX idx_role (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `restaurants` (
    `id` VARCHAR(50) PRIMARY KEY,
    `name` VARCHAR(150) NOT NULL,
    `slug` VARCHAR(150),
    `zone` VARCHAR(100),
    `cuisines` TEXT,
    `avg_rating` DECIMAL(3,2) DEFAULT 4.5,
    `rating_count` INT DEFAULT 100,
    `delivery_time_mins` VARCHAR(50) DEFAULT '30-40',
    `cost_for_two` INT DEFAULT 300,
    `image_url` TEXT,
    `is_open` TINYINT(1) DEFAULT 1,
    `is_veg_only` TINYINT(1) DEFAULT 0,
    `is_popular` TINYINT(1) DEFAULT 0,
    `is_local_favourite` TINYINT(1) DEFAULT 0,
    `packaging_charge` INT DEFAULT 20,
    `owner_user_id` VARCHAR(50),
    `raw_json` LONGTEXT,
    INDEX idx_zone (`zone`),
    INDEX idx_veg (`is_veg_only`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `menu_items` (
    `id` VARCHAR(50) PRIMARY KEY,
    `restaurant_id` VARCHAR(50) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `category` VARCHAR(100),
    `price` DECIMAL(10,2) NOT NULL,
    `description` TEXT,
    `image_url` TEXT,
    `is_veg` TINYINT(1) DEFAULT 0,
    `is_available` TINYINT(1) DEFAULT 1,
    `is_bestseller` TINYINT(1) DEFAULT 0,
    `rating` DECIMAL(3,2) DEFAULT 4.5,
    `raw_json` LONGTEXT,
    INDEX idx_rest (`restaurant_id`),
    INDEX idx_cat (`category`),
    INDEX idx_veg (`is_veg`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `orders` (
    `id` VARCHAR(50) PRIMARY KEY,
    `order_number` VARCHAR(50) NOT NULL,
    `customer_id` VARCHAR(50) NOT NULL,
    `customer_name` VARCHAR(150),
    `customer_phone` VARCHAR(50),
    `restaurant_id` VARCHAR(50) NOT NULL,
    `restaurant_name` VARCHAR(150),
    `restaurant_image` TEXT,
    `total_amount` DECIMAL(10,2) NOT NULL,
    `subtotal` DECIMAL(10,2) NOT NULL,
    `delivery_charge` DECIMAL(10,2) DEFAULT 0,
    `packaging_charge` DECIMAL(10,2) DEFAULT 0,
    `discount` DECIMAL(10,2) DEFAULT 0,
    `tax` DECIMAL(10,2) DEFAULT 0,
    `status` VARCHAR(50) DEFAULT 'placed',
    `payment_method` VARCHAR(50) DEFAULT 'online',
    `payment_status` VARCHAR(50) DEFAULT 'completed',
    `delivery_otp` VARCHAR(10),
    `delivery_address` LONGTEXT,
    `items` LONGTEXT,
    `timeline` LONGTEXT,
    `cooking_instructions` TEXT,
    `delivery_instructions` TEXT,
    `created_at` VARCHAR(50),
    INDEX idx_cust (`customer_id`),
    INDEX idx_rest (`restaurant_id`),
    INDEX idx_status (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `reviews` (
    `id` VARCHAR(50) PRIMARY KEY,
    `order_id` VARCHAR(50),
    `restaurant_id` VARCHAR(50),
    `customer_id` VARCHAR(50),
    `customer_name` VARCHAR(150),
    `rating` INT DEFAULT 5,
    `comment` TEXT,
    `created_at` VARCHAR(50),
    INDEX idx_rev_rest (`restaurant_id`),
    INDEX idx_rev_order (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
