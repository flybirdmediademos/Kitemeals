<?php
// =============================================================================
// Kite Meals - MySQL Schema Migration & Database Seeder
// =============================================================================

header("Content-Type: application/json; charset=UTF-8");
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Load .env if present
if (file_exists(__DIR__ . '/../.env')) {
    $lines = file(__DIR__ . '/../.env', FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos(trim($line), '#') === 0) continue;
        if (strpos($line, '=') !== false) {
            list($k, $v) = explode('=', $line, 2);
            putenv(trim($k) . '=' . trim($v));
            $_ENV[trim($k)] = trim($v);
        }
    }
}

$dbHost = getenv('DB_HOST') ?: 'localhost';
$dbName = getenv('DB_NAME') ?: '';
$dbUser = getenv('DB_USER') ?: '';
$dbPass = getenv('DB_PASS') ?: '';

try {
    $pdo = new PDO("mysql:host={$dbHost};dbname={$dbName};charset=utf8mb4", $dbUser, $dbPass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);

    // 1. Create Tables
    $queries = [
        "CREATE TABLE IF NOT EXISTS `system_settings` (
            `key_name` VARCHAR(100) PRIMARY KEY,
            `value` LONGTEXT NOT NULL,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;",

        "CREATE TABLE IF NOT EXISTS `delivery_zones` (
            `id` VARCHAR(50) PRIMARY KEY,
            `name` VARCHAR(100) NOT NULL,
            `pincodes` TEXT,
            `delivery_fee` INT DEFAULT 30,
            `is_active` TINYINT(1) DEFAULT 1
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;",

        "CREATE TABLE IF NOT EXISTS `banners` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;",

        "CREATE TABLE IF NOT EXISTS `coupons` (
            `id` VARCHAR(50) PRIMARY KEY,
            `code` VARCHAR(50) NOT NULL UNIQUE,
            `discount_percent` INT DEFAULT 0,
            `discount_amount` INT DEFAULT 0,
            `max_discount` INT DEFAULT 0,
            `min_order_value` INT DEFAULT 0,
            `description` TEXT,
            `is_active` TINYINT(1) DEFAULT 1
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;",

        "CREATE TABLE IF NOT EXISTS `users` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;",

        "CREATE TABLE IF NOT EXISTS `restaurants` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;",

        "CREATE TABLE IF NOT EXISTS `menu_items` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;",

        "CREATE TABLE IF NOT EXISTS `orders` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;",

        "CREATE TABLE IF NOT EXISTS `reviews` (
            `id` VARCHAR(50) PRIMARY KEY,
            `order_id` VARCHAR(50),
            `restaurant_id` VARCHAR(50),
            `customer_id` VARCHAR(50),
            `rating` INT DEFAULT 5,
            `comment` TEXT,
            `created_at` VARCHAR(50)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;"
    ];

    foreach ($queries as $sql) {
        $pdo->exec($sql);
    }

    // 2. Read Seed JSON Data
    $possiblePaths = [
        __DIR__ . '/data/kitemeals_db.json',
        __DIR__ . '/../data/kitemeals_db.json',
        __DIR__ . '/server/data/kitemeals_db.json'
    ];
    $jsonFile = null;
    foreach ($possiblePaths as $p) {
        if (file_exists($p)) {
            $jsonFile = $p;
            break;
        }
    }

    $dbData = [];
    if ($jsonFile) {
        $dbData = json_decode(file_get_contents($jsonFile), true) ?: [];
    }

    $report = [
        'json_source' => $jsonFile,
        'tables_created' => count($queries),
        'seeded' => []
    ];

    // 3. Seed System Settings
    if (!empty($dbData['system_settings'])) {
        $stmt = $pdo->prepare("INSERT INTO `system_settings` (`key_name`, `value`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)");
        foreach ($dbData['system_settings'] as $k => $v) {
            $stmt->execute([$k, is_array($v) ? json_encode($v) : strval($v)]);
        }
        $report['seeded']['system_settings'] = count($dbData['system_settings']);
    }

    // 4. Seed Delivery Zones
    if (!empty($dbData['delivery_zones'])) {
        $stmt = $pdo->prepare("INSERT INTO `delivery_zones` (`id`, `name`, `pincodes`, `delivery_fee`, `is_active`) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE `name`=VALUES(`name`), `delivery_fee`=VALUES(`delivery_fee`), `is_active`=VALUES(`is_active`)");
        foreach ($dbData['delivery_zones'] as $z) {
            $stmt->execute([
                $z['id'],
                $z['name'],
                json_encode($z['pincodes'] ?? []),
                $z['delivery_fee'] ?? 30,
                !empty($z['is_active']) ? 1 : 0
            ]);
        }
        $report['seeded']['delivery_zones'] = count($dbData['delivery_zones']);
    }

    // 5. Seed Banners
    if (!empty($dbData['banners'])) {
        $stmt = $pdo->prepare("INSERT INTO `banners` (`id`, `title`, `subtitle`, `image_url`, `cta_link`, `cta_text`, `badge`, `bg_gradient`, `is_active`, `raw_json`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE `title`=VALUES(`title`), `image_url`=VALUES(`image_url`), `raw_json`=VALUES(`raw_json`)");
        foreach ($dbData['banners'] as $b) {
            $stmt->execute([
                $b['id'],
                $b['title'] ?? '',
                $b['subtitle'] ?? '',
                $b['image_url'] ?? '',
                $b['cta_link'] ?? '',
                $b['cta_text'] ?? '',
                $b['badge'] ?? '',
                $b['bg_gradient'] ?? '',
                !empty($b['is_active']) ? 1 : 0,
                json_encode($b)
            ]);
        }
        $report['seeded']['banners'] = count($dbData['banners']);
    }

    // 6. Seed Coupons
    if (!empty($dbData['coupons'])) {
        $stmt = $pdo->prepare("INSERT INTO `coupons` (`id`, `code`, `discount_percent`, `discount_amount`, `max_discount`, `min_order_value`, `description`, `is_active`) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE `discount_percent`=VALUES(`discount_percent`), `discount_amount`=VALUES(`discount_amount`), `description`=VALUES(`description`)");
        foreach ($dbData['coupons'] as $c) {
            $couponId = $c['id'] ?? ('cpn-' . strtolower($c['code']));
            $stmt->execute([
                $couponId,
                strtoupper($c['code']),
                $c['discount_percent'] ?? 0,
                $c['discount_amount'] ?? 0,
                $c['max_discount'] ?? 0,
                $c['min_order_value'] ?? 0,
                $c['description'] ?? '',
                !empty($c['is_active']) ? 1 : 0
            ]);
        }
        $report['seeded']['coupons'] = count($dbData['coupons']);
    }

    // 7. Seed Users
    if (!empty($dbData['users'])) {
        $stmt = $pdo->prepare("INSERT INTO `users` (`id`, `name`, `email`, `phone`, `password_hash`, `role`, `status`, `addresses`, `created_at`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE `name`=VALUES(`name`), `role`=VALUES(`role`), `addresses`=VALUES(`addresses`)");
        foreach ($dbData['users'] as $u) {
            $stmt->execute([
                $u['id'],
                $u['name'] ?? '',
                strtolower($u['email'] ?? ''),
                $u['phone'] ?? '',
                $u['password_hash'] ?? '',
                $u['role'] ?? 'customer',
                $u['status'] ?? 'active',
                json_encode($u['addresses'] ?? []),
                $u['created_at'] ?? date('c')
            ]);
        }
        $report['seeded']['users'] = count($dbData['users']);
    }

    // 8. Seed Restaurants
    if (!empty($dbData['restaurants'])) {
        $stmt = $pdo->prepare("INSERT INTO `restaurants` (`id`, `name`, `slug`, `zone`, `cuisines`, `avg_rating`, `rating_count`, `delivery_time_mins`, `cost_for_two`, `image_url`, `is_open`, `is_veg_only`, `is_popular`, `is_local_favourite`, `packaging_charge`, `owner_user_id`, `raw_json`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE `name`=VALUES(`name`), `image_url`=VALUES(`image_url`), `raw_json`=VALUES(`raw_json`)");
        foreach ($dbData['restaurants'] as $r) {
            $stmt->execute([
                $r['id'],
                $r['name'],
                $r['slug'] ?? '',
                $r['zone'] ?? '',
                json_encode($r['cuisines'] ?? []),
                $r['avg_rating'] ?? 4.5,
                $r['rating_count'] ?? 100,
                $r['delivery_time_mins'] ?? '30-40',
                $r['cost_for_two'] ?? 300,
                $r['image_url'] ?? '',
                !empty($r['is_open']) ? 1 : 0,
                !empty($r['is_veg_only']) ? 1 : 0,
                !empty($r['is_popular']) ? 1 : 0,
                !empty($r['is_local_favourite']) ? 1 : 0,
                $r['packaging_charge'] ?? 20,
                $r['owner_user_id'] ?? null,
                json_encode($r)
            ]);
        }
        $report['seeded']['restaurants'] = count($dbData['restaurants']);
    }

    // 9. Seed Menu Items
    if (!empty($dbData['menu_items'])) {
        $stmt = $pdo->prepare("INSERT INTO `menu_items` (`id`, `restaurant_id`, `name`, `category`, `price`, `description`, `image_url`, `is_veg`, `is_available`, `is_bestseller`, `rating`, `raw_json`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE `name`=VALUES(`name`), `price`=VALUES(`price`), `image_url`=VALUES(`image_url`), `raw_json`=VALUES(`raw_json`)");
        foreach ($dbData['menu_items'] as $m) {
            $stmt->execute([
                $m['id'],
                $m['restaurant_id'],
                $m['name'],
                $m['category'] ?? ($m['category_name'] ?? 'General'),
                $m['price'] ?? 100,
                $m['description'] ?? '',
                $m['image_url'] ?? '',
                !empty($m['is_veg']) ? 1 : 0,
                !isset($m['is_available']) || !empty($m['is_available']) ? 1 : 0,
                !empty($m['is_bestseller']) ? 1 : 0,
                $m['rating'] ?? 4.5,
                json_encode($m)
            ]);
        }
        $report['seeded']['menu_items'] = count($dbData['menu_items']);
    }

    // 10. Seed Orders
    if (!empty($dbData['orders'])) {
        $stmt = $pdo->prepare("INSERT INTO `orders` (`id`, `order_number`, `customer_id`, `customer_name`, `customer_phone`, `restaurant_id`, `restaurant_name`, `restaurant_image`, `total_amount`, `subtotal`, `delivery_charge`, `packaging_charge`, `discount`, `tax`, `status`, `payment_method`, `payment_status`, `delivery_otp`, `delivery_address`, `items`, `timeline`, `cooking_instructions`, `delivery_instructions`, `created_at`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE `status`=VALUES(`status`)");
        foreach ($dbData['orders'] as $o) {
            $stmt->execute([
                $o['id'],
                $o['order_number'] ?? ('KM-' . rand(1000, 9999)),
                $o['customer_id'] ?? 'usr-cust-01',
                $o['customer_name'] ?? '',
                $o['customer_phone'] ?? '',
                $o['restaurant_id'] ?? '',
                $o['restaurant_name'] ?? '',
                $o['restaurant_image'] ?? '',
                $o['total_amount'] ?? 0,
                $o['subtotal'] ?? 0,
                $o['delivery_charge'] ?? 0,
                $o['packaging_charge'] ?? 0,
                $o['discount'] ?? 0,
                $o['tax'] ?? 0,
                $o['status'] ?? 'placed',
                $o['payment_method'] ?? 'online',
                $o['payment_status'] ?? 'completed',
                $o['delivery_otp'] ?? '1234',
                json_encode($o['delivery_address'] ?? []),
                json_encode($o['items'] ?? []),
                json_encode($o['timeline'] ?? []),
                $o['cooking_instructions'] ?? '',
                $o['delivery_instructions'] ?? '',
                $o['created_at'] ?? date('c')
            ]);
        }
        $report['seeded']['orders'] = count($dbData['orders']);
    }

    // 11. Final Count Check
    $tablesStmt = $pdo->query("SHOW TABLES");
    $allTables = $tablesStmt->fetchAll(PDO::FETCH_COLUMN);

    $counts = [];
    foreach ($allTables as $t) {
        $c = $pdo->query("SELECT COUNT(*) FROM `{$t}`")->fetchColumn();
        $counts[$t] = intval($c);
    }

    echo json_encode([
        'success' => true,
        'message' => 'Kite Meals MySQL Database successfully migrated and populated!',
        'database' => $dbName,
        'tables' => $allTables,
        'row_counts' => $counts,
        'report' => $report
    ], JSON_PRETTY_PRINT);

} catch (Throwable $e) {
    http_response_code(200);
    echo json_encode([
        'success' => false,
        'error_type' => get_class($e),
        'message' => $e->getMessage(),
        'file' => $e->getFile(),
        'line' => $e->getLine()
    ], JSON_PRETTY_PRINT);
}
