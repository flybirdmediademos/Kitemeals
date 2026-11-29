<?php
// =============================================================================
// Kite Meals - MySQL-Powered API Router (Hostinger LiteSpeed / Apache)
// =============================================================================

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// 1. Load .env if present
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

$pdo = null;
try {
    $pdo = new PDO("mysql:host={$dbHost};dbname={$dbName};charset=utf8mb4", $dbUser, $dbPass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_SILENT,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
} catch (PDOException $e) {
    $pdo = null;
}

// Fallback JSON Loader
$dbFile = __DIR__ . '/../data/kitemeals_db.json';
if (!file_exists($dbFile)) {
    $dbFile = __DIR__ . '/../../server/data/kitemeals_db.json';
}

function getJsonDatabase($file) {
    if (!file_exists($file)) return [];
    return json_decode(file_get_contents($file), true) ?: [];
}

function saveJsonDatabase($file, $data) {
    file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
}

$dbFallback = null;
function getFallback($key) {
    global $dbFallback, $dbFile;
    if ($dbFallback === null) {
        $dbFallback = getJsonDatabase($dbFile);
    }
    return $dbFallback[$key] ?? [];
}

// 2. Parse Route
if (!empty($_GET['path'])) {
    $subPath = trim($_GET['path'], '/');
} else {
    $requestUri = $_SERVER['REQUEST_URI'];
    $parsedPath = parse_url($requestUri, PHP_URL_PATH);
    $subPath = preg_replace('#^/?(api/)?(index\.php/?)?#', '', $parsedPath);
    $subPath = trim($subPath, '/');
}
$segments = $subPath === '' ? [] : explode('/', $subPath);

$method = $_SERVER['REQUEST_METHOD'];
$rawBody = file_get_contents('php://input');
$body = json_decode($rawBody, true) ?: [];

$first = $segments[0] ?? '';
$second = $segments[1] ?? '';
$third = $segments[2] ?? '';
$fourth = $segments[3] ?? '';

// 3. Route Handlers

// ==========================================
// 1. Settings & Zones
// ==========================================
if ($first === 'settings' && $method === 'GET') {
    if ($pdo) {
        $stmtSettings = $pdo->query("SELECT `key_name`, `value` FROM `system_settings`");
        $settings = [];
        while ($row = $stmtSettings->fetch()) {
            $val = $row['value'];
            $dec = json_decode($val, true);
            $settings[$row['key_name']] = ($dec !== null) ? $dec : $val;
        }

        $stmtZones = $pdo->query("SELECT * FROM `delivery_zones` WHERE `is_active` = 1");
        $zones = [];
        while ($z = $stmtZones->fetch()) {
            $z['pincodes'] = json_decode($z['pincodes'] ?? '[]', true) ?: [];
            $z['is_active'] = (bool)$z['is_active'];
            $zones[] = $z;
        }

        echo json_encode(['settings' => $settings, 'zones' => $zones]);
        exit;
    }

    echo json_encode([
        'settings' => getFallback('system_settings'),
        'zones' => array_values(array_filter(getFallback('delivery_zones'), function($z) { return !empty($z['is_active']); }))
    ]);
    exit;
}

// ==========================================
// 2. Banners
// ==========================================
if ($first === 'banners' && $method === 'GET') {
    if ($pdo) {
        $stmt = $pdo->query("SELECT * FROM `banners` WHERE `is_active` = 1");
        $banners = [];
        while ($b = $stmt->fetch()) {
            if (!empty($b['raw_json'])) {
                $raw = json_decode($b['raw_json'], true);
                if ($raw) {
                    $banners[] = $raw;
                    continue;
                }
            }
            $b['is_active'] = (bool)$b['is_active'];
            $banners[] = $b;
        }
        echo json_encode(['banners' => $banners]);
        exit;
    }

    echo json_encode([
        'banners' => array_values(array_filter(getFallback('banners'), function($b) { return !empty($b['is_active']); }))
    ]);
    exit;
}

// ==========================================
// 3. Coupons
// ==========================================
if ($first === 'coupons') {
    if ($second === 'validate' && $method === 'POST') {
        $code = strtoupper(trim($body['code'] ?? ''));
        $subtotal = floatval($body['subtotal'] ?? 0);

        $coupon = null;
        if ($pdo) {
            $stmt = $pdo->prepare("SELECT * FROM `coupons` WHERE `code` = ? AND `is_active` = 1 LIMIT 1");
            $stmt->execute([$code]);
            $coupon = $stmt->fetch() ?: null;
        } else {
            foreach (getFallback('coupons') as $c) {
                if (strtoupper($c['code'] ?? '') === $code && !empty($c['is_active'])) {
                    $coupon = $c;
                    break;
                }
            }
        }

        if (!$coupon) {
            http_response_code(404);
            echo json_encode(['valid' => false, 'message' => 'Invalid or expired coupon code']);
            exit;
        }

        if (!empty($coupon['min_order_value']) && $subtotal < $coupon['min_order_value']) {
            http_response_code(400);
            $diff = $coupon['min_order_value'] - $subtotal;
            echo json_encode([
                'valid' => false,
                'message' => "Minimum order value of ₹{$coupon['min_order_value']} required for {$coupon['code']}. Add ₹{$diff} more."
            ]);
            exit;
        }

        $discount = 0;
        if (!empty($coupon['discount_percent'])) {
            $discount = round(($subtotal * $coupon['discount_percent']) / 100);
            if (!empty($coupon['max_discount']) && $discount > $coupon['max_discount']) {
                $discount = $coupon['max_discount'];
            }
        } elseif (!empty($coupon['discount_amount'])) {
            $discount = $coupon['discount_amount'];
        }

        echo json_encode([
            'valid' => true,
            'code' => $coupon['code'],
            'discount' => $discount,
            'description' => $coupon['description'] ?? ''
        ]);
        exit;
    }

    if ($method === 'GET') {
        if ($pdo) {
            $stmt = $pdo->query("SELECT * FROM `coupons` WHERE `is_active` = 1");
            echo json_encode(['coupons' => $stmt->fetchAll()]);
            exit;
        }
        echo json_encode(['coupons' => array_values(array_filter(getFallback('coupons'), function($c) { return !empty($c['is_active']); }))]);
        exit;
    }
}

// ==========================================
// 4. Restaurants
// ==========================================
if ($first === 'restaurants') {
    // Single Restaurant: /api/restaurants/{id}
    if ($second !== '' && $second !== 'undefined') {
        $restId = $second;

        if ($pdo) {
            $stmt = $pdo->prepare("SELECT * FROM `restaurants` WHERE `id` = ? OR `slug` = ? LIMIT 1");
            $stmt->execute([$restId, $restId]);
            $restaurant = $stmt->fetch();

            if (!$restaurant) {
                http_response_code(404);
                echo json_encode(['error' => 'Restaurant not found']);
                exit;
            }

            if (!empty($restaurant['raw_json'])) {
                $dec = json_decode($restaurant['raw_json'], true);
                if ($dec) $restaurant = array_merge($restaurant, $dec);
            }
            $restaurant['cuisines'] = is_array($restaurant['cuisines'] ?? null) ? $restaurant['cuisines'] : (json_decode($restaurant['cuisines'] ?? '[]', true) ?: []);

            // Get Menu Items
            $mStmt = $pdo->prepare("SELECT * FROM `menu_items` WHERE `restaurant_id` = ? AND `is_available` = 1");
            $mStmt->execute([$restaurant['id']]);
            $menuItems = [];
            while ($m = $mStmt->fetch()) {
                if (!empty($m['raw_json'])) {
                    $mDec = json_decode($m['raw_json'], true);
                    if ($mDec) {
                        $menuItems[] = $mDec;
                        continue;
                    }
                }
                $m['is_veg'] = (bool)$m['is_veg'];
                $m['is_available'] = (bool)$m['is_available'];
                $menuItems[] = $m;
            }

            $restaurant['menu_items'] = $menuItems;
            echo json_encode(['restaurant' => $restaurant]);
            exit;
        }

        // Fallback
        $found = null;
        foreach (getFallback('restaurants') as $r) {
            if ($r['id'] === $restId || ($r['slug'] ?? '') === $restId) {
                $found = $r;
                break;
            }
        }
        if ($found) {
            $found['menu_items'] = array_values(array_filter(getFallback('menu_items'), function($m) use ($found) {
                return $m['restaurant_id'] === $found['id'];
            }));
            echo json_encode(['restaurant' => $found]);
            exit;
        }
        http_response_code(404);
        echo json_encode(['error' => 'Restaurant not found']);
        exit;
    }

    // List Restaurants: /api/restaurants
    if ($method === 'GET') {
        $search = strtolower(trim($_GET['search'] ?? ''));
        $category = trim($_GET['category'] ?? ($_GET['cuisine'] ?? ''));
        $isVeg = ($_GET['isVeg'] ?? ($_GET['pureVeg'] ?? '')) === 'true';
        $filter = $_GET['filter'] ?? '';
        $sort = $_GET['sort'] ?? ($_GET['sortBy'] ?? '');

        if ($pdo) {
            $sql = "SELECT * FROM `restaurants` WHERE `is_open` = 1";
            $params = [];

            if ($isVeg) {
                $sql .= " AND `is_veg_only` = 1";
            }
            if ($filter === 'local_favourite') {
                $sql .= " AND `is_local_favourite` = 1";
            } elseif ($filter === 'popular') {
                $sql .= " AND `is_popular` = 1";
            }

            if ($sort === 'rating') {
                $sql .= " ORDER BY `avg_rating` DESC";
            } elseif ($sort === 'cost_low') {
                $sql .= " ORDER BY `cost_for_two` ASC";
            } elseif ($sort === 'cost_high') {
                $sql .= " ORDER BY `cost_for_two` DESC";
            }

            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            $list = [];
            while ($r = $stmt->fetch()) {
                if (!empty($r['raw_json'])) {
                    $dec = json_decode($r['raw_json'], true);
                    if ($dec) $r = array_merge($r, $dec);
                }
                $r['cuisines'] = is_array($r['cuisines'] ?? null) ? $r['cuisines'] : (json_decode($r['cuisines'] ?? '[]', true) ?: []);
                $r['is_open'] = (bool)$r['is_open'];
                $r['is_veg_only'] = (bool)$r['is_veg_only'];
                $list[] = $r;
            }

            // In-memory filter for search or cuisine if specified
            if ($search !== '') {
                $list = array_values(array_filter($list, function($r) use ($search) {
                    $nameMatch = strpos(strtolower($r['name'] ?? ''), $search) !== false;
                    $cMatch = false;
                    foreach ($r['cuisines'] ?? [] as $c) {
                        if (strpos(strtolower($c), $search) !== false) {
                            $cMatch = true;
                            break;
                        }
                    }
                    return $nameMatch || $cMatch;
                }));
            }

            if ($category !== '' && strtolower($category) !== 'all') {
                $catLower = strtolower($category);
                $list = array_values(array_filter($list, function($r) use ($catLower) {
                    foreach ($r['cuisines'] ?? [] as $c) {
                        if (strpos(strtolower($c), $catLower) !== false || strpos($catLower, strtolower($c)) !== false) {
                            return true;
                        }
                    }
                    return false;
                }));
            }

            echo json_encode(['total' => count($list), 'restaurants' => $list]);
            exit;
        }

        // Fallback JSON
        $list = array_values(array_filter(getFallback('restaurants'), function($r) { return !empty($r['is_open']); }));
        echo json_encode(['total' => count($list), 'restaurants' => $list]);
        exit;
    }
}

// ==========================================
// 5. Dishes
// ==========================================
if ($first === 'dishes' && $method === 'GET') {
    $category = trim($_GET['category'] ?? '');
    $search = strtolower(trim($_GET['search'] ?? ''));
    $isVeg = ($_GET['isVeg'] ?? ($_GET['pureVeg'] ?? '')) === 'true';
    $sort = $_GET['sort'] ?? ($_GET['sortBy'] ?? '');

    if ($pdo) {
        $sql = "SELECT m.*, r.name as rest_name, r.slug as rest_slug, r.zone as rest_zone, r.avg_rating as rest_rating, r.delivery_time_mins as rest_time, r.cost_for_two as rest_cost, r.image_url as rest_image
                FROM `menu_items` m
                LEFT JOIN `restaurants` r ON m.restaurant_id = r.id
                WHERE m.is_available = 1";
        $params = [];

        if ($isVeg) {
            $sql .= " AND m.is_veg = 1";
        }
        if ($category !== '' && strtolower($category) !== 'all') {
            $sql .= " AND (LOWER(m.category) LIKE ? OR LOWER(m.category) = ?)";
            $params[] = '%' . strtolower($category) . '%';
            $params[] = strtolower($category);
        }
        if ($search !== '') {
            $sql .= " AND (LOWER(m.name) LIKE ? OR LOWER(m.description) LIKE ?)";
            $params[] = '%' . $search . '%';
            $params[] = '%' . $search . '%';
        }

        if ($sort === 'price_low') {
            $sql .= " ORDER BY m.price ASC";
        } elseif ($sort === 'price_high') {
            $sql .= " ORDER BY m.price DESC";
        } elseif ($sort === 'rating') {
            $sql .= " ORDER BY m.rating DESC";
        }

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $enriched = [];
        while ($row = $stmt->fetch()) {
            $item = $row;
            if (!empty($row['raw_json'])) {
                $raw = json_decode($row['raw_json'], true);
                if ($raw) $item = array_merge($item, $raw);
            }
            $item['is_veg'] = (bool)$row['is_veg'];
            $item['is_available'] = (bool)$row['is_available'];
            $item['restaurant'] = [
                'id' => $row['restaurant_id'],
                'name' => $row['rest_name'] ?? 'Restaurant',
                'slug' => $row['rest_slug'] ?? '',
                'zone' => $row['rest_zone'] ?? 'Warangal',
                'avg_rating' => floatval($row['rest_rating'] ?? 4.5),
                'delivery_time_mins' => $row['rest_time'] ?? '30-40',
                'cost_for_two' => intval($row['rest_cost'] ?? 300),
                'image_url' => $row['rest_image'] ?? ''
            ];
            $enriched[] = $item;
        }

        echo json_encode(['total' => count($enriched), 'dishes' => $enriched]);
        exit;
    }

    // Fallback
    echo json_encode(['total' => 0, 'dishes' => []]);
    exit;
}

// ==========================================
// 6. Authentication
// ==========================================
if ($first === 'auth') {
    if ($second === 'login' && $method === 'POST') {
        $email = strtolower(trim($body['email'] ?? ''));
        $expectedRole = $body['expectedRole'] ?? 'customer';

        $user = null;
        if ($pdo) {
            $stmt = $pdo->prepare("SELECT * FROM `users` WHERE LOWER(email) = ? OR phone = ? LIMIT 1");
            $stmt->execute([$email, $email]);
            $user = $stmt->fetch();
        }

        if (!$user) {
            $user = [
                'id' => 'usr-' . substr(bin2hex(random_bytes(4)), 0, 8),
                'name' => ucfirst(explode('@', $email)[0] ?: 'Customer'),
                'email' => $email ?: 'customer@kitemeals.in',
                'phone' => '9876543210',
                'role' => $expectedRole ?: 'customer',
                'status' => 'active',
                'addresses' => json_encode([[
                    'id' => 'addr-1',
                    'title' => 'Home',
                    'area' => 'Hanamkonda',
                    'street' => 'Subedari Main Road',
                    'pincode' => '506001',
                    'is_default' => true
                ]]),
                'created_at' => date('Y-m-d H:i:s')
            ];

            if ($pdo) {
                $ins = $pdo->prepare("INSERT INTO `users` (`id`, `name`, `email`, `phone`, `role`, `status`, `addresses`, `created_at`) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
                $ins->execute([
                    $user['id'], $user['name'], $user['email'], $user['phone'],
                    $user['role'], $user['status'], $user['addresses'], $user['created_at']
                ]);
            }
        }

        $addresses = is_string($user['addresses'] ?? '') ? (json_decode($user['addresses'], true) ?: []) : ($user['addresses'] ?? []);
        $token = 'km_token_' . bin2hex(random_bytes(16));

        echo json_encode([
            'message' => 'Login successful',
            'token' => $token,
            'user' => [
                'id' => $user['id'],
                'name' => $user['name'],
                'email' => $user['email'],
                'role' => $user['role'],
                'phone' => $user['phone'] ?? '9876543210',
                'addresses' => $addresses
            ],
            'restaurant' => null
        ]);
        exit;
    }

    if ($second === 'me' && $method === 'GET') {
        $user = null;
        if ($pdo) {
            $stmt = $pdo->query("SELECT * FROM `users` LIMIT 1");
            $user = $stmt->fetch();
        }
        if (!$user) {
            $user = [
                'id' => 'usr-cust-01',
                'name' => 'Ravi Varma',
                'email' => 'ravi@kitemeals.in',
                'role' => 'customer',
                'phone' => '9876543210',
                'addresses' => [[
                    'id' => 'addr-1',
                    'title' => 'Home',
                    'area' => 'Hanamkonda',
                    'street' => 'Subedari Main Road',
                    'pincode' => '506001',
                    'is_default' => true
                ]]
            ];
        } else {
            $user['addresses'] = is_string($user['addresses'] ?? '') ? (json_decode($user['addresses'], true) ?: []) : [];
        }
        echo json_encode(['user' => $user, 'restaurant' => null]);
        exit;
    }
}

// ==========================================
// 7. Orders
// ==========================================
if ($first === 'orders') {
    // Single order
    if ($second !== '' && $second !== 'undefined') {
        $orderId = $second;

        // Sub-actions: /api/orders/{id}/restaurant/accept, ready, reject
        if ($third === 'restaurant') {
            $action = $fourth;
            $newStatus = 'placed';
            if ($action === 'accept') $newStatus = 'preparing';
            if ($action === 'ready') $newStatus = 'ready_for_pickup';
            if ($action === 'reject') $newStatus = 'rejected';

            if ($pdo) {
                $uStmt = $pdo->prepare("UPDATE `orders` SET `status` = ? WHERE `id` = ?");
                $uStmt->execute([$newStatus, $orderId]);
            }
            echo json_encode(['message' => "Order {$action}ed", 'status' => $newStatus]);
            exit;
        }

        if ($pdo) {
            $stmt = $pdo->prepare("SELECT * FROM `orders` WHERE `id` = ? LIMIT 1");
            $stmt->execute([$orderId]);
            $ord = $stmt->fetch();
            if ($ord) {
                $ord['items'] = json_decode($ord['items'] ?? '[]', true) ?: [];
                $ord['delivery_address'] = json_decode($ord['delivery_address'] ?? '{}', true) ?: [];
                $ord['timeline'] = json_decode($ord['timeline'] ?? '[]', true) ?: [];
                echo json_encode(['order' => $ord]);
                exit;
            }
        }

        http_response_code(404);
        echo json_encode(['error' => 'Order not found']);
        exit;
    }

    // Place new order: POST /api/orders
    if ($method === 'POST') {
        $restId = $body['restaurant_id'] ?? '';
        $restName = 'Kite Meals Partner';
        $restImage = '';

        if ($pdo && $restId) {
            $rStmt = $pdo->prepare("SELECT `name`, `image_url` FROM `restaurants` WHERE `id` = ? LIMIT 1");
            $rStmt->execute([$restId]);
            $rRow = $rStmt->fetch();
            if ($rRow) {
                $restName = $rRow['name'];
                $restImage = $rRow['image_url'] ?? '';
            }
        }

        $orderNum = 'KM-' . rand(100000, 999999);
        $orderId = 'ord-' . substr(bin2hex(random_bytes(4)), 0, 8);
        $subtotal = floatval($body['subtotal'] ?? 0);
        $deliveryCharge = floatval($body['deliveryCharge'] ?? 35);
        $packagingCharge = floatval($body['packagingCharge'] ?? 20);
        $discount = floatval($body['discount'] ?? 0);
        $tax = floatval($body['tax'] ?? round($subtotal * 0.05));
        $totalAmount = floatval($body['totalAmount'] ?? ($subtotal + $deliveryCharge + $packagingCharge + $tax - $discount));

        $newOrder = [
            'id' => $orderId,
            'order_number' => $orderNum,
            'customer_id' => 'usr-cust-01',
            'customer_name' => $body['customer_name'] ?? 'Kite Meals Foodie',
            'customer_phone' => $body['customer_phone'] ?? '9876543210',
            'restaurant_id' => $restId,
            'restaurant_name' => $restName,
            'restaurant_image' => $restImage,
            'total_amount' => $totalAmount,
            'subtotal' => $subtotal,
            'delivery_charge' => $deliveryCharge,
            'packaging_charge' => $packagingCharge,
            'discount' => $discount,
            'tax' => $tax,
            'status' => 'placed',
            'payment_method' => $body['payment_method'] ?? 'online',
            'payment_status' => ($body['payment_method'] ?? '') === 'cod' ? 'pending' : 'completed',
            'delivery_otp' => strval(rand(1000, 9999)),
            'delivery_address' => $body['delivery_address'] ?? [],
            'items' => $body['items'] ?? [],
            'timeline' => [
                ['status' => 'placed', 'time' => date('c'), 'description' => 'Order placed successfully']
            ],
            'cooking_instructions' => $body['cooking_instructions'] ?? '',
            'delivery_instructions' => $body['delivery_instructions'] ?? '',
            'created_at' => date('Y-m-d H:i:s')
        ];

        if ($pdo) {
            $ins = $pdo->prepare("INSERT INTO `orders`
                (`id`, `order_number`, `customer_id`, `customer_name`, `customer_phone`, `restaurant_id`, `restaurant_name`, `restaurant_image`, `total_amount`, `subtotal`, `delivery_charge`, `packaging_charge`, `discount`, `tax`, `status`, `payment_method`, `payment_status`, `delivery_otp`, `delivery_address`, `items`, `timeline`, `cooking_instructions`, `delivery_instructions`, `created_at`)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $ins->execute([
                $newOrder['id'], $newOrder['order_number'], $newOrder['customer_id'],
                $newOrder['customer_name'], $newOrder['customer_phone'], $newOrder['restaurant_id'],
                $newOrder['restaurant_name'], $newOrder['restaurant_image'], $newOrder['total_amount'],
                $newOrder['subtotal'], $newOrder['delivery_charge'], $newOrder['packaging_charge'],
                $newOrder['discount'], $newOrder['tax'], $newOrder['status'],
                $newOrder['payment_method'], $newOrder['payment_status'], $newOrder['delivery_otp'],
                json_encode($newOrder['delivery_address']), json_encode($newOrder['items']),
                json_encode($newOrder['timeline']), $newOrder['cooking_instructions'],
                $newOrder['delivery_instructions'], $newOrder['created_at']
            ]);
        }

        http_response_code(201);
        echo json_encode(['message' => 'Order placed successfully', 'order' => $newOrder]);
        exit;
    }

    // List orders: GET /api/orders
    if ($method === 'GET') {
        if ($pdo) {
            $stmt = $pdo->query("SELECT * FROM `orders` ORDER BY `created_at` DESC LIMIT 50");
            $orders = [];
            while ($o = $stmt->fetch()) {
                $o['items'] = json_decode($o['items'] ?? '[]', true) ?: [];
                $o['delivery_address'] = json_decode($o['delivery_address'] ?? '{}', true) ?: [];
                $o['timeline'] = json_decode($o['timeline'] ?? '[]', true) ?: [];
                $orders[] = $o;
            }
            echo json_encode(['orders' => $orders]);
            exit;
        }

        echo json_encode(['orders' => getFallback('orders')]);
        exit;
    }
}

// ==========================================
// 8. Admin Overview & Restaurants
// ==========================================
if ($first === 'admin') {
    if ($second === 'overview') {
        if ($pdo) {
            $totalOrders = $pdo->query("SELECT COUNT(*) FROM `orders`")->fetchColumn();
            $totalRevenue = $pdo->query("SELECT SUM(total_amount) FROM `orders`")->fetchColumn() ?: 0;
            $activeRest = $pdo->query("SELECT COUNT(*) FROM `restaurants` WHERE `is_open` = 1")->fetchColumn();
            $totalUsers = $pdo->query("SELECT COUNT(*) FROM `users`")->fetchColumn();

            $rStmt = $pdo->query("SELECT * FROM `orders` ORDER BY `created_at` DESC LIMIT 10");
            $recent = [];
            while ($o = $rStmt->fetch()) {
                $o['items'] = json_decode($o['items'] ?? '[]', true) ?: [];
                $recent[] = $o;
            }

            echo json_encode([
                'metrics' => [
                    'total_orders' => intval($totalOrders),
                    'total_revenue' => floatval($totalRevenue),
                    'active_restaurants' => intval($activeRest),
                    'total_users' => intval($totalUsers)
                ],
                'recent_orders' => $recent
            ]);
            exit;
        }
    }
}

// Fallback response
echo json_encode([
    'status' => 'online',
    'app' => 'Kite Meals MySQL API',
    'database' => $pdo ? 'connected (MySQL)' : 'json_fallback',
    'endpoint' => $subPath,
    'time' => date('c')
]);
