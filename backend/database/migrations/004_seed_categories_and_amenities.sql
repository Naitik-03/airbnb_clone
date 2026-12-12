-- Migration 004: Seed initial categories and amenities
USE airbnb_clone;

INSERT IGNORE INTO categories (name, slug, icon_url, display_order, status_flag, created_at, updated_at) VALUES
('Icons', 'icons', 'Sparkles', 1, 1, NOW(), NOW()),
('Amazing pools', 'amazing-pools', 'Waves', 2, 1, NOW(), NOW()),
('Beachfront', 'beachfront', 'Umbrella', 3, 1, NOW(), NOW()),
('Cabins', 'cabins', 'Home', 4, 1, NOW(), NOW()),
('Countryside', 'countryside', 'Trees', 5, 1, NOW(), NOW()),
('Amazing views', 'amazing-views', 'Mountain', 6, 1, NOW(), NOW()),
('Farms', 'farms', 'Tractor', 7, 1, NOW(), NOW()),
('Lakefront', 'lakefront', 'Sailboat', 8, 1, NOW(), NOW()),
('Mansions', 'mansions', 'Building2', 9, 1, NOW(), NOW()),
('Treehouses', 'treehouses', 'TreePine', 10, 1, NOW(), NOW()),
('Tiny homes', 'tiny-homes', 'Box', 11, 1, NOW(), NOW()),
('Castles', 'castles', 'Castle', 12, 1, NOW(), NOW()),
('Tropical', 'tropical', 'Palmtree', 13, 1, NOW(), NOW()),
('OMG!', 'omg', 'Zap', 14, 1, NOW(), NOW()),
('Domes', 'domes', 'CircleDot', 15, 1, NOW(), NOW()),
('Camping', 'camping', 'Tent', 16, 1, NOW(), NOW());

INSERT IGNORE INTO amenities (name, icon_name, category_group, status_flag, created_at, updated_at) VALUES
('Fast Wi-Fi', 'Wifi', 'essentials', 1, NOW(), NOW()),
('Dedicated workspace', 'Laptop', 'essentials', 1, NOW(), NOW()),
('Kitchen', 'Utensils', 'essentials', 1, NOW(), NOW()),
('Washing machine', 'Shirt', 'essentials', 1, NOW(), NOW()),
('Air conditioning', 'Wind', 'essentials', 1, NOW(), NOW()),
('Heating', 'Flame', 'essentials', 1, NOW(), NOW()),
('TV with standard cable/satellite', 'Tv', 'features', 1, NOW(), NOW()),
('Private pool', 'Waves', 'features', 1, NOW(), NOW()),
('Hot tub', 'Bath', 'features', 1, NOW(), NOW()),
('Free parking on premises', 'Car', 'features', 1, NOW(), NOW()),
('EV charger', 'BatteryCharging', 'features', 1, NOW(), NOW()),
('Gym', 'Dumbbell', 'features', 1, NOW(), NOW()),
('BBQ grill', 'Flame', 'features', 1, NOW(), NOW()),
('Smoke alarm', 'AlertTriangle', 'safety', 1, NOW(), NOW()),
('Carbon monoxide alarm', 'ShieldAlert', 'safety', 1, NOW(), NOW()),
('First aid kit', 'Cross', 'safety', 1, NOW(), NOW()),
('Fire extinguisher', 'ShieldCheck', 'safety', 1, NOW(), NOW());
