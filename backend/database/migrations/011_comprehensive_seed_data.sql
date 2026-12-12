-- Migration 011: Comprehensive Seed Data for Sprint 10
-- Categories (30+), Amenities (50+), Users (10+), Properties (20+), Bookings (10+), Reviews (15+)

USE airbnb_clone;

-- 1. Default Admin & Test Users (BCrypt Hash for 'Password123!' and 'admin123')
-- Ensure primary host rajesh.host (ID 10) has host role
INSERT INTO users (id, email, password_hash, first_name, last_name, phone, country, is_host, is_superhost, is_verified, role, status_flag, created_at, updated_at) VALUES
(10, 'rajesh.host@airbnbclone.in', '$2a$10$a6VCBJFXFsEgQnhSbgfdve5JVuXWeuOl0lldTjsFw2RrRhpN9c.ce', 'Rajesh', 'Verma', '+919820012345', 'India', 1, 1, 1, 'host', 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE
  role = 'host',
  is_host = 1,
  status_flag = 1,
  updated_at = NOW();

INSERT INTO users (email, password_hash, first_name, last_name, phone, country, is_host, is_superhost, is_verified, role, status_flag, created_at, updated_at) VALUES
('admin@airbnb.com', '$2a$10$a6VCBJFXFsEgQnhSbgfdve5JVuXWeuOl0lldTjsFw2RrRhpN9c.ce', 'Admin', 'User', '+919800000001', 'India', 0, 0, 1, 'admin', 1, NOW(), NOW()),
('priya.patel@airbnbclone.in', '$2a$10$a6VCBJFXFsEgQnhSbgfdve5JVuXWeuOl0lldTjsFw2RrRhpN9c.ce', 'Priya', 'Patel', '+919800000002', 'India', 1, 1, 1, 'host', 1, NOW(), NOW()),
('rohan.roy@airbnbclone.in', '$2a$10$a6VCBJFXFsEgQnhSbgfdve5JVuXWeuOl0lldTjsFw2RrRhpN9c.ce', 'Rohan', 'Roy', '+919800000003', 'India', 1, 1, 1, 'host', 1, NOW(), NOW()),
('anita.deshmukh@airbnbclone.in', '$2a$10$a6VCBJFXFsEgQnhSbgfdve5JVuXWeuOl0lldTjsFw2RrRhpN9c.ce', 'Anita', 'Deshmukh', '+919800000004', 'India', 1, 0, 1, 'host', 1, NOW(), NOW()),
('vikram.sethi@airbnbclone.in', '$2a$10$a6VCBJFXFsEgQnhSbgfdve5JVuXWeuOl0lldTjsFw2RrRhpN9c.ce', 'Vikram', 'Sethi', '+919800000005', 'India', 1, 1, 1, 'host', 1, NOW(), NOW()),
('meera.nair@airbnbclone.in', '$2a$10$a6VCBJFXFsEgQnhSbgfdve5JVuXWeuOl0lldTjsFw2RrRhpN9c.ce', 'Meera', 'Nair', '+919800000006', 'India', 1, 1, 1, 'host', 1, NOW(), NOW()),
('kabir.mehta@airbnbclone.in', '$2a$10$a6VCBJFXFsEgQnhSbgfdve5JVuXWeuOl0lldTjsFw2RrRhpN9c.ce', 'Kabir', 'Mehta', '+919800000007', 'India', 0, 0, 1, 'guest', 1, NOW(), NOW()),
('tanvi.verma@airbnbclone.in', '$2a$10$a6VCBJFXFsEgQnhSbgfdve5JVuXWeuOl0lldTjsFw2RrRhpN9c.ce', 'Tanvi', 'Verma', '+919800000008', 'India', 0, 0, 1, 'guest', 1, NOW(), NOW()),
('aditya.joshi@airbnbclone.in', '$2a$10$a6VCBJFXFsEgQnhSbgfdve5JVuXWeuOl0lldTjsFw2RrRhpN9c.ce', 'Aditya', 'Joshi', '+919800000009', 'India', 0, 0, 1, 'guest', 1, NOW(), NOW()),
('pooja.kulkarni@airbnbclone.in', '$2a$10$a6VCBJFXFsEgQnhSbgfdve5JVuXWeuOl0lldTjsFw2RrRhpN9c.ce', 'Pooja', 'Kulkarni', '+919800000010', 'India', 0, 0, 1, 'guest', 1, NOW(), NOW()),
('siddharth.rao@airbnbclone.in', '$2a$10$a6VCBJFXFsEgQnhSbgfdve5JVuXWeuOl0lldTjsFw2RrRhpN9c.ce', 'Siddharth', 'Rao', '+919800000011', 'India', 0, 0, 1, 'guest', 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE
  role = VALUES(role),
  is_host = VALUES(is_host),
  status_flag = 1,
  updated_at = NOW();

-- 2. Expand to 30+ Categories
INSERT IGNORE INTO categories (name, slug, icon_url, display_order, status_flag, created_at, updated_at) VALUES
('Heritage Havelis', 'heritage-havelis', 'Castle', 17, 1, NOW(), NOW()),
('Desert Camps', 'desert-camps', 'Tent', 18, 1, NOW(), NOW()),
('Houseboats', 'houseboats', 'Sailboat', 19, 1, NOW(), NOW()),
('Tea Estates', 'tea-estates', 'Trees', 20, 1, NOW(), NOW()),
('Vineyards', 'vineyards', 'Wine', 21, 1, NOW(), NOW()),
('Mountain Chalets', 'mountain-chalets', 'Mountain', 22, 1, NOW(), NOW()),
('Spiritual Retreats', 'spiritual-retreats', 'Sparkles', 23, 1, NOW(), NOW()),
('Skiing', 'skiing', 'Snowflake', 24, 1, NOW(), NOW()),
('Islands', 'islands', 'Palmtree', 25, 1, NOW(), NOW()),
('Luxe Stays', 'luxe-stays', 'Crown', 26, 1, NOW(), NOW()),
('Off-the-grid', 'off-the-grid', 'Compass', 27, 1, NOW(), NOW()),
('Historical Homes', 'historical-homes', 'Landmark', 28, 1, NOW(), NOW()),
('Riverside', 'riverside', 'Waves', 29, 1, NOW(), NOW()),
('National Parks', 'national-parks', 'Binoculars', 30, 1, NOW(), NOW()),
('Design Homes', 'design-homes', 'Gem', 31, 1, NOW(), NOW()),
('Surfing', 'surfing', 'Waves', 32, 1, NOW(), NOW()),
('Golfing', 'golfing', 'Target', 33, 1, NOW(), NOW()),
('Windmills', 'windmills', 'Wind', 34, 1, NOW(), NOW()),
('Caves', 'caves', 'Mountain', 35, 1, NOW(), NOW());

-- 3. Expand to 50+ Amenities
INSERT IGNORE INTO amenities (name, icon_name, category_group, status_flag, created_at, updated_at) VALUES
('Hair dryer', 'Wind', 'Bathroom', 1, NOW(), NOW()),
('Shampoo', 'Droplet', 'Bathroom', 1, NOW(), NOW()),
('Conditioner', 'Droplets', 'Bathroom', 1, NOW(), NOW()),
('Body soap', 'Sparkles', 'Bathroom', 1, NOW(), NOW()),
('Hot water', 'Flame', 'Bathroom', 1, NOW(), NOW()),
('Bathtub', 'Bath', 'Bathroom', 1, NOW(), NOW()),
('Towels and bed sheets', 'Layers', 'Bedroom & Laundry', 1, NOW(), NOW()),
('Hangers', 'Tag', 'Bedroom & Laundry', 1, NOW(), NOW()),
('Bed linen', 'Layers', 'Bedroom & Laundry', 1, NOW(), NOW()),
('Extra pillows and blankets', 'Layers', 'Bedroom & Laundry', 1, NOW(), NOW()),
('Iron', 'Zap', 'Bedroom & Laundry', 1, NOW(), NOW()),
('Clothes drying rack', 'Maximize', 'Bedroom & Laundry', 1, NOW(), NOW()),
('Mosquito net', 'Shield', 'Bedroom & Laundry', 1, NOW(), NOW()),
('55-inch 4K TV', 'Tv', 'Entertainment', 1, NOW(), NOW()),
('Sound system', 'Volume2', 'Entertainment', 1, NOW(), NOW()),
('Books and reading material', 'BookOpen', 'Entertainment', 1, NOW(), NOW()),
('Board games', 'Dice', 'Entertainment', 1, NOW(), NOW()),
('Ping pong table', 'Activity', 'Entertainment', 1, NOW(), NOW()),
('Crib', 'Smile', 'Family', 1, NOW(), NOW()),
('High chair', 'Smile', 'Family', 1, NOW(), NOW()),
('Ceiling fan', 'Wind', 'Heating & Cooling', 1, NOW(), NOW()),
('Indoor fireplace', 'Flame', 'Heating & Cooling', 1, NOW(), NOW()),
('Exterior security cameras', 'Eye', 'Home Safety', 1, NOW(), NOW()),
('Lock on bedroom door', 'Lock', 'Home Safety', 1, NOW(), NOW()),
('Pocket Wi-Fi', 'Wifi', 'Internet & Office', 1, NOW(), NOW()),
('Refrigerator', 'Box', 'Kitchen & Dining', 1, NOW(), NOW()),
('Microwave', 'Zap', 'Kitchen & Dining', 1, NOW(), NOW()),
('Cooking basics (pots, oil, salt)', 'Utensils', 'Kitchen & Dining', 1, NOW(), NOW()),
('Dishes and silverware', 'Coffee', 'Kitchen & Dining', 1, NOW(), NOW()),
('Freezer', 'Snowflake', 'Kitchen & Dining', 1, NOW(), NOW()),
('Dishwasher', 'CheckCircle', 'Kitchen & Dining', 1, NOW(), NOW()),
('Induction stove', 'Flame', 'Kitchen & Dining', 1, NOW(), NOW()),
('Oven', 'Box', 'Kitchen & Dining', 1, NOW(), NOW()),
('Coffee maker', 'Coffee', 'Kitchen & Dining', 1, NOW(), NOW()),
('Toaster', 'Zap', 'Kitchen & Dining', 1, NOW(), NOW()),
('Dining table', 'Square', 'Kitchen & Dining', 1, NOW(), NOW()),
('Wine glasses', 'Wine', 'Kitchen & Dining', 1, NOW(), NOW()),
('Patio or balcony', 'Compass', 'Outdoor', 1, NOW(), NOW()),
('Backyard garden', 'Trees', 'Outdoor', 1, NOW(), NOW()),
('Fire pit', 'Flame', 'Outdoor', 1, NOW(), NOW()),
('Outdoor furniture', 'Coffee', 'Outdoor', 1, NOW(), NOW()),
('Outdoor dining area', 'Utensils', 'Outdoor', 1, NOW(), NOW()),
('Sun loungers', 'Sun', 'Outdoor', 1, NOW(), NOW()),
('Hammock', 'Anchor', 'Outdoor', 1, NOW(), NOW()),
('Free street parking', 'Car', 'Parking & Facilities', 1, NOW(), NOW()),
('Lift / Elevator', 'ArrowUp', 'Parking & Facilities', 1, NOW(), NOW()),
('Luggage drop-off allowed', 'Briefcase', 'Services', 1, NOW(), NOW()),
('Long-term stays allowed', 'Calendar', 'Services', 1, NOW(), NOW()),
('Cleaning available during stay', 'Sparkles', 'Services', 1, NOW(), NOW()),
('Self check-in with keypad', 'Key', 'Services', 1, NOW(), NOW());

-- 4. 20+ Sample Properties across India (IDs 111-122)
INSERT INTO properties (
  id, host_id, title, description, property_type, place_type,
  address_line1, city, state, country, pincode,
  latitude, longitude, max_guests, bedrooms, beds, bathrooms,
  price_per_night, cleaning_fee, weekly_discount, monthly_discount,
  cancellation_policy, is_featured, is_approved,
  avg_rating, total_reviews, total_bookings, status_flag, created_at, updated_at
) VALUES
(111, 2, 'The Glasshouse on the Ganges', 'Perched cliffside along the sacred river Ganges surrounded by lychee and mango orchards, offering private beach access and serene Himalayan views.', 'villa', 'entire_place', 'Near Marine Drive, Badrinath Road', 'Rishikesh', 'Uttarakhand', 'India', '249192', 30.0869, 78.2676, 8, 4, 4, 4, 14500.00, 1500.00, 10.00, 20.00, 'flexible', 1, 1, 4.92, 18, 25, 1, NOW(), NOW()),
(112, 6, 'Kumarakom Heritage Backwater Villa', 'Traditional wooden nalukettu home right on the tranquil Vembanad Lake backwaters with private jetty, infinity pool, and personal chef serving authentic Kerala cuisine.', 'villa', 'entire_place', 'Backwater Road, Kavanattinkara', 'Kumarakom', 'Kerala', 'India', '686563', 9.6175, 76.4301, 6, 3, 3, 3, 18000.00, 2000.00, 12.00, 22.00, 'moderate', 1, 1, 4.95, 24, 30, 1, NOW(), NOW()),
(113, 3, 'Royal Desert Palace Luxury Camp', 'Glamping under starlit Thar desert skies with handcrafted royal swiss tents, private plunge pools, folk music evenings, and camel dune safaris.', 'tent', 'entire_place', 'Sam Sand Dunes', 'Jaisalmer', 'Rajasthan', 'India', '345001', 26.8295, 70.5284, 4, 2, 2, 2, 9500.00, 800.00, 8.00, 15.00, 'flexible', 1, 1, 4.88, 15, 20, 1, NOW(), NOW()),
(114, 5, 'Gulmarg Alpine Ski Chalet', 'Winter ski-in/ski-out wooden chalet with panoramic vistas of the snow-clad Pir Panjal range, heated flooring, stone fireplace, and cedarwood hot tub.', 'cabin', 'entire_place', 'Gondola Point Road', 'Gulmarg', 'Jammu & Kashmir', 'India', '193403', 34.0484, 74.3805, 6, 3, 4, 3, 22000.00, 2500.00, 10.00, 20.00, 'strict', 1, 1, 4.97, 31, 40, 1, NOW(), NOW()),
(115, 2, 'Coorg Mist & Arabica Plantation Bungalow', 'Colonial 1920s plantation manor nestled in 80 acres of misty coffee estates, private stream bathing, bird watching trails, and authentic Kodava dining.', 'house', 'entire_place', 'Madikeri Estate Road', 'Coorg', 'Karnataka', 'India', '571201', 12.4244, 75.7382, 10, 4, 5, 4, 11000.00, 1200.00, 10.00, 20.00, 'flexible', 1, 1, 4.89, 21, 28, 1, NOW(), NOW()),
(116, 4, 'Ladakhi Stone Eco-Cottage with Stargazing Roof', 'Traditional sundried earthen and stone architectural lodge facing the Indus valley and snow peaks of the Karakoram range with rooftop telescope.', 'cottage', 'entire_place', 'Upper Tukcha Road', 'Leh', 'Ladakh', 'India', '194101', 34.1526, 77.5771, 4, 2, 2, 2, 8500.00, 800.00, 5.00, 12.00, 'moderate', 1, 1, 4.91, 16, 22, 1, NOW(), NOW()),
(117, 3, 'Villa Solitude Beachfront Poolside Estate', 'Contemporary Balinese luxury pool villa minutes from Mandwa jetty with private lush lawn, gazebo bar, indoor games room, and direct golden beach access.', 'villa', 'entire_place', 'Awas Beach Road', 'Alibaug', 'Maharashtra', 'India', '402201', 18.7845, 72.8710, 12, 5, 6, 5, 28000.00, 3000.00, 15.00, 25.00, 'strict', 1, 1, 4.94, 28, 35, 1, NOW(), NOW()),
(118, 4, 'Pondicherry French Quarter Maison', 'Charming 18th-century Franco-Tamil colonial townhouse with sunlit yellow courtyards, antique four-poster beds, and steps away from Promenade beach.', 'house', 'entire_place', 'Rue Suffren, White Town', 'Puducherry', 'Puducherry', 'India', '605001', 11.9338, 79.8335, 6, 3, 3, 3, 9800.00, 1000.00, 8.00, 18.00, 'flexible', 1, 1, 4.86, 19, 26, 1, NOW(), NOW()),
(119, 5, 'Darjeeling Planter’s Heritage Mist Villa', 'Victorian heritage estate overlooking Mt. Kanchenjunga with working fireplace, organic gardens, tea tasting cellar, and manicured lawns.', 'house', 'entire_place', 'Lebong Cart Road', 'Darjeeling', 'West Bengal', 'India', '734101', 27.0410, 88.2663, 8, 4, 4, 3, 13200.00, 1400.00, 10.00, 20.00, 'moderate', 1, 1, 4.90, 23, 32, 1, NOW(), NOW()),
(120, 2, 'Kutch Rann White Sands Eco Resort', 'Hand-painted traditional Bhunga mud cottages decorated with mirror work (lippan art), desert stargazing, and walking distance to the Great Rann salt desert.', 'cottage', 'entire_place', 'White Desert Road', 'Dhordo', 'Gujarat', 'India', '370510', 23.8344, 69.5165, 5, 2, 3, 2, 7500.00, 600.00, 5.00, 10.00, 'flexible', 1, 1, 4.85, 14, 18, 1, NOW(), NOW()),
(121, 3, 'Pine Ridge Heritage Villa Shimla', 'Colonial cedarwood hillside villa with wraparound glass conservatory, wood-burning stove, barbecue deck, and uninterrupted views of snow peaks.', 'house', 'entire_place', 'Mashobra Forest Road', 'Shimla', 'Himachal Pradesh', 'India', '171007', 31.1048, 77.1734, 8, 4, 4, 4, 15000.00, 1500.00, 10.00, 20.00, 'moderate', 1, 1, 4.93, 27, 36, 1, NOW(), NOW()),
(122, 6, 'Havelock Turquoise Private Cove Villa', 'Secluded tropical beachfront villa on Vijaynagar beach with turquoise reef lagoon, private sundeck, open-air rainforest showers, and kayak rentals.', 'villa', 'entire_place', 'Beach No. 5, Vijaynagar', 'Havelock Island', 'Andaman and Nicobar', 'India', '744211', 11.9761, 92.9876, 6, 3, 3, 3, 26000.00, 2500.00, 12.00, 25.00, 'strict', 1, 1, 4.96, 33, 45, 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  price_per_night = VALUES(price_per_night),
  is_approved = 1,
  is_featured = 1,
  status_flag = 1,
  updated_at = NOW();

-- 5. Seed Images for New Properties
INSERT IGNORE INTO property_images (property_id, image_url, caption, display_order, is_cover, status_flag, created_at, updated_at) VALUES
(111, 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80', 'Glasshouse Ganges frontage', 1, 1, 1, NOW(), NOW()),
(111, 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80', 'Private cliffside deck', 2, 0, 1, NOW(), NOW()),
(112, 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80', 'Kerala Backwaters Infinity Pool', 1, 1, 1, NOW(), NOW()),
(112, 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80', 'Private boat jetty', 2, 0, 1, NOW(), NOW()),
(113, 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80', 'Thar Desert Luxury Glamping', 1, 1, 1, NOW(), NOW()),
(114, 'https://images.unsplash.com/photo-1502784444187-359ac186c5bb?auto=format&fit=crop&w=1200&q=80', 'Gulmarg Alpine Chalet Snow View', 1, 1, 1, NOW(), NOW()),
(115, 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80', 'Coorg Coffee Estate Manor', 1, 1, 1, NOW(), NOW()),
(116, 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80', 'Leh Himalayan Stone House', 1, 1, 1, NOW(), NOW()),
(117, 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80', 'Alibaug Luxury Pool Estate', 1, 1, 1, NOW(), NOW()),
(118, 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80', 'Pondicherry French Courtyard', 1, 1, 1, NOW(), NOW()),
(119, 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1200&q=80', 'Darjeeling Mountain Mist Retreat', 1, 1, 1, NOW(), NOW()),
(120, 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80', 'Kutch White Desert Bhunga', 1, 1, 1, NOW(), NOW()),
(121, 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80', 'Shimla Pine Ridge Heritage House', 1, 1, 1, NOW(), NOW()),
(122, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80', 'Andaman Havelock Turquoise Bay', 1, 1, 1, NOW(), NOW());

-- 6. Link Categories to Properties
INSERT IGNORE INTO property_categories (property_id, category_id, status_flag, created_at, updated_at)
SELECT 111, id, 1, NOW(), NOW() FROM categories WHERE slug IN ('amazing-views', 'riverside', 'luxe-stays');
INSERT IGNORE INTO property_categories (property_id, category_id, status_flag, created_at, updated_at)
SELECT 112, id, 1, NOW(), NOW() FROM categories WHERE slug IN ('houseboats', 'lakefront', 'amazing-pools');
INSERT IGNORE INTO property_categories (property_id, category_id, status_flag, created_at, updated_at)
SELECT 113, id, 1, NOW(), NOW() FROM categories WHERE slug IN ('desert-camps', 'camping', 'omg');
INSERT IGNORE INTO property_categories (property_id, category_id, status_flag, created_at, updated_at)
SELECT 114, id, 1, NOW(), NOW() FROM categories WHERE slug IN ('skiing', 'mountain-chalets', 'amazing-views');
INSERT IGNORE INTO property_categories (property_id, category_id, status_flag, created_at, updated_at)
SELECT 115, id, 1, NOW(), NOW() FROM categories WHERE slug IN ('tea-estates', 'countryside', 'farms');
INSERT IGNORE INTO property_categories (property_id, category_id, status_flag, created_at, updated_at)
SELECT 116, id, 1, NOW(), NOW() FROM categories WHERE slug IN ('off-the-grid', 'amazing-views', 'spiritual-retreats');
INSERT IGNORE INTO property_categories (property_id, category_id, status_flag, created_at, updated_at)
SELECT 117, id, 1, NOW(), NOW() FROM categories WHERE slug IN ('beachfront', 'amazing-pools', 'mansions');
INSERT IGNORE INTO property_categories (property_id, category_id, status_flag, created_at, updated_at)
SELECT 118, id, 1, NOW(), NOW() FROM categories WHERE slug IN ('historical-homes', 'design-homes');
INSERT IGNORE INTO property_categories (property_id, category_id, status_flag, created_at, updated_at)
SELECT 119, id, 1, NOW(), NOW() FROM categories WHERE slug IN ('tea-estates', 'mountain-chalets', 'amazing-views');
INSERT IGNORE INTO property_categories (property_id, category_id, status_flag, created_at, updated_at)
SELECT 120, id, 1, NOW(), NOW() FROM categories WHERE slug IN ('desert-camps', 'tiny-homes');
INSERT IGNORE INTO property_categories (property_id, category_id, status_flag, created_at, updated_at)
SELECT 121, id, 1, NOW(), NOW() FROM categories WHERE slug IN ('cabins', 'mountain-chalets', 'amazing-views');
INSERT IGNORE INTO property_categories (property_id, category_id, status_flag, created_at, updated_at)
SELECT 122, id, 1, NOW(), NOW() FROM categories WHERE slug IN ('beachfront', 'islands', 'tropical');

-- 7. 10+ Seed Bookings with Mixed Statuses (Confirmed, Completed, Cancelled, Pending)
INSERT IGNORE INTO bookings (
  id, booking_code, property_id, guest_id, host_id,
  check_in_date, check_out_date, num_nights, num_guests,
  price_per_night, subtotal, cleaning_fee, service_fee, total_amount,
  booking_status, payment_status, payment_method, cancellation_reason,
  status_flag, created_at, updated_at
) VALUES
(1001, 'AB-RKSH01', 111, 7, 2, '2026-12-10', '2026-12-14', 4, 4, 14500.00, 58000.00, 1500.00, 8120.00, 67620.00, 'confirmed', 'paid', 'credit_card', NULL, 1, NOW(), NOW()),
(1002, 'AB-KLM002', 112, 8, 6, '2026-11-01', '2026-11-04', 3, 2, 18000.00, 54000.00, 2000.00, 7560.00, 63560.00, 'completed', 'paid', 'upi', NULL, 1, NOW(), NOW()),
(1003, 'AB-JSL003', 113, 9, 3, '2026-12-24', '2026-12-27', 3, 2, 9500.00, 28500.00, 800.00, 3990.00, 33290.00, 'confirmed', 'paid', 'credit_card', NULL, 1, NOW(), NOW()),
(1004, 'AB-GLM004', 114, 10, 5, '2026-10-15', '2026-10-18', 3, 4, 22000.00, 66000.00, 2500.00, 9240.00, 77740.00, 'completed', 'paid', 'net_banking', NULL, 1, NOW(), NOW()),
(1005, 'AB-CRG005', 115, 11, 2, '2026-12-05', '2026-12-08', 3, 6, 11000.00, 33000.00, 1200.00, 4620.00, 38820.00, 'confirmed', 'paid', 'upi', NULL, 1, NOW(), NOW()),
(1006, 'AB-LEH006', 116, 7, 4, '2026-09-12', '2026-09-15', 3, 2, 8500.00, 25500.00, 800.00, 3570.00, 29870.00, 'completed', 'paid', 'credit_card', NULL, 1, NOW(), NOW()),
(1007, 'AB-ALB007', 117, 8, 3, '2026-12-30', '2027-01-02', 3, 8, 28000.00, 84000.00, 3000.00, 11760.00, 98760.00, 'confirmed', 'paid', 'credit_card', NULL, 1, NOW(), NOW()),
(1008, 'AB-PND008', 118, 9, 4, '2026-11-20', '2026-11-22', 2, 2, 9800.00, 19600.00, 1000.00, 2744.00, 23344.00, 'cancelled', 'refunded', 'upi', 'Guest flight cancelled due to weather', 1, NOW(), NOW()),
(1009, 'AB-DRJ009', 119, 10, 5, '2026-12-18', '2026-12-21', 3, 4, 13200.00, 39600.00, 1400.00, 5544.00, 46544.00, 'confirmed', 'paid', 'net_banking', NULL, 1, NOW(), NOW()),
(1010, 'AB-HVL010', 122, 11, 6, '2026-12-25', '2026-12-29', 4, 4, 26000.00, 104000.00, 2500.00, 14560.00, 121060.00, 'confirmed', 'paid', 'credit_card', NULL, 1, NOW(), NOW()),
(1011, 'AB-PND011', 118, 7, 4, '2027-01-10', '2027-01-13', 3, 2, 9800.00, 29400.00, 1000.00, 4116.00, 34516.00, 'pending', 'pending', 'upi', NULL, 1, NOW(), NOW());

-- 8. 15+ Reviews across Seed Properties
INSERT IGNORE INTO reviews (
  id, booking_id, property_id, reviewer_id,
  overall_rating, cleanliness_rating, accuracy_rating,
  communication_rating, location_rating, check_in_rating, value_rating,
  review_text, host_response, status_flag, created_at, updated_at
) VALUES
(101, 1002, 112, 8, 5.0, 5, 5, 5, 5, 5, 5, 'Waking up to the morning mist over Vembanad Lake was magical. The private chef prepared exquisite meen pollichathu and appams. Truly God’s Own Country!', 'Thank you Tanvi! It was our absolute pleasure hosting your family.', 1, NOW(), NOW()),
(102, 1004, 114, 10, 5.0, 5, 5, 5, 5, 5, 5, 'Ski-in and ski-out right from the back door! The heated cedar tub under the snow was the highlight of our vacation in Gulmarg.', 'Delighted you enjoyed the fresh powder and the hot tub, Pooja!', 1, NOW(), NOW()),
(103, 1006, 116, 7, 4.9, 5, 5, 5, 5, 5, 4, 'Unmatched stargazing! The telescope on the roof allowed us to see the rings of Saturn clearly in Ladakh’s crisp night sky. Highly recommended.', 'Thank you Kabir! We hope to welcome you again during the apricot blossom season.', 1, NOW(), NOW()),
(104, 1001, 111, 7, 4.9, 5, 5, 5, 5, 5, 5, 'The sound of the Ganges rushing past at night was deeply relaxing. The architecture and glass frontage are world-class.', NULL, 1, NOW(), NOW()),
(105, 1003, 113, 9, 4.8, 5, 4, 5, 5, 5, 5, 'The desert safari and folk dancers around the campfire exceeded all expectations. Tents are comfortable and air-conditioned.', 'Thank you Aditya! The desert welcomes you anytime.', 1, NOW(), NOW()),
(106, 1005, 115, 11, 4.9, 5, 5, 5, 5, 5, 5, 'Immersed in coffee flowers and mist. The estate walk and fresh filter coffee in the morning were sublime.', NULL, 1, NOW(), NOW()),
(107, 1007, 117, 8, 5.0, 5, 5, 5, 5, 5, 5, 'Best weekend gateway from Mumbai! Seamless speedboat transfer to Mandwa and the villa was immaculate.', 'So glad you had a relaxing weekend, Tanvi! Come back soon.', 1, NOW(), NOW()),
(108, 1009, 119, 10, 4.9, 5, 5, 5, 5, 5, 5, 'The view of Kanchenjunga from the master bedroom balcony took our breath away. Incredible hospitality.', NULL, 1, NOW(), NOW()),
(109, 1010, 122, 11, 5.0, 5, 5, 5, 5, 5, 5, 'Crystal clear turquoise water just 20 steps from our private deck. We saw turtles while snorkeling right out front!', 'Thank you Siddharth! The island looks forward to your next visit.', 1, NOW(), NOW()),
(110, 1004, 114, 7, 4.8, 5, 5, 4, 5, 5, 5, 'The wooden craftsmanship and warm fireplaces made this our favorite Himalayan winter trip ever.', NULL, 1, NOW(), NOW()),
(111, 1002, 112, 9, 4.9, 5, 5, 5, 5, 5, 5, 'Sunset canoe ride arranged by the host was unforgettable. Immaculate hygiene and super comfy beds.', NULL, 1, NOW(), NOW()),
(112, 1001, 111, 8, 4.9, 5, 5, 5, 5, 5, 4, 'Yoga in the morning right on the private river stone beach was heavenly. Outstanding property.', NULL, 1, NOW(), NOW()),
(113, 1003, 113, 7, 4.8, 5, 5, 5, 5, 4, 5, 'Unique glamping experience. Watching the sunset behind the sand dunes will stay with us forever.', NULL, 1, NOW(), NOW()),
(114, 1005, 115, 10, 4.9, 5, 5, 5, 5, 5, 5, 'Spacious bedrooms, lush greenery, and peace. Great for our family reunion.', NULL, 1, NOW(), NOW()),
(115, 1007, 117, 11, 5.0, 5, 5, 5, 5, 5, 5, 'Stunning pool, high ceilings, fast wifi, and great sound system for outdoor dinners.', NULL, 1, NOW(), NOW());
