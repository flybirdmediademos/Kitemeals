-- Kite Meals - Seed SQL
-- Demo Data for Warangal Food Delivery Platform

INSERT INTO `delivery_zones` (`id`, `name`, `pincodes`, `delivery_fee`, `is_active`) VALUES
('zone-hanamkonda', 'Hanamkonda', '506001,506002', 25, 1),
('zone-warangal', 'Warangal City', '506002,506003', 30, 1),
('zone-kazipet', 'Kazipet', '506004,506005', 35, 1)
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

INSERT INTO `coupons` (`id`, `code`, `discount_percent`, `discount_amount`, `max_discount`, `min_order_value`, `description`, `is_active`) VALUES
('c1', 'WELCOMEKITE', 20, 0, 75, 199, '20% OFF up to ₹75 on first 3 orders', 1),
('c2', 'WARANGAL50', 0, 50, 50, 299, 'Flat ₹50 OFF on orders above ₹299', 1)
ON DUPLICATE KEY UPDATE `code`=VALUES(`code`);
