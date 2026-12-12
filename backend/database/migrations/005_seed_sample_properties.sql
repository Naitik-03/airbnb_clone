-- Migration 005: Seed comprehensive sample listings across India with images and categories
USE airbnb_clone;

-- Ensure sample host exists
INSERT IGNORE INTO users (
  id, first_name, last_name, email, phone, password_hash,
  role, is_host, is_superhost, is_verified, response_rate, response_time,
  status_flag, created_at, updated_at
) VALUES (
  10, 'Rajesh', 'Verma', 'rajesh.host@airbnbclone.in', '+919820012345',
  '$2a$10$a6VCBJFXFsEgQnhSbgfdve5JVuXWeuOl0lldTjsFw2RrRhpN9c.ce', -- Password123!
  'host', 1, 1, 1, 98.00, 'within an hour',
  1, NOW(), NOW()
);

-- Insert 10 Sample Properties across India
INSERT IGNORE INTO properties (
  id, host_id, title, description, property_type, place_type,
  address_line1, city, state, country, pincode,
  latitude, longitude, max_guests, bedrooms, beds, bathrooms,
  price_per_night, cleaning_fee, weekly_discount, monthly_discount,
  is_featured, is_approved, avg_rating, total_reviews, total_bookings,
  status_flag, created_by, updated_by, created_at, updated_at
) VALUES
(
  101, 10, 'The Glass House Villa with Private Infinity Pool',
  'Perched on the cliff edge in Lonavala with mesmerizing 180-degree valley views. Features an open-air heated pool, manicured lawns, high-speed Wi-Fi, and a private butler on demand.',
  'villa', 'entire_place', 'Hill Top Estate, Sector 7', 'Lonavala', 'Maharashtra', 'India', '410401',
  18.7557, 73.4091, 10, 4, 5, 4,
  18500.00, 1500.00, 10.00, 20.00,
  1, 1, 4.96, 42, 65,
  1, 10, 10, NOW(), NOW()
),
(
  102, 10, 'Sun-Drenched Beachfront Villa by the Sea',
  'Direct sandy access to Candolim beach. Enjoy evening sunsets, outdoor rain shower, private plunge pool, and fresh seafood barbecue facilities.',
  'villa', 'entire_place', 'Calangute - Candolim Beach Rd', 'Candolim', 'Goa', 'India', '403515',
  15.5175, 73.7628, 8, 3, 4, 3,
  14200.00, 1200.00, 12.00, 25.00,
  1, 1, 4.92, 58, 80,
  1, 10, 10, NOW(), NOW()
),
(
  103, 10, 'Himalayan Cedar Log Cabin with Snow Peak Views',
  'Rustic cedarwood cabin surrounded by apple orchards and pine forests in Old Manali. Cozy indoor stone fireplace, high-speed fiber internet, and warm wooden interiors.',
  'cabin', 'entire_place', 'Club House Road, Old Manali', 'Manali', 'Himachal Pradesh', 'India', '175131',
  32.2530, 77.1750, 4, 2, 2, 2,
  6800.00, 800.00, 8.00, 15.00,
  1, 1, 4.89, 31, 44,
  1, 10, 10, NOW(), NOW()
),
(
  104, 10, 'The Royal Heritage Haveli with Lake Pichola View',
  'Experience regal Rajasthani hospitality in a restored 200-year-old heritage haveli overlooking Lake Pichola. Intricate jharokhas, courtyards, and rooftop sunset dining.',
  'castle', 'entire_place', 'Hanuman Ghat, Old City', 'Udaipur', 'Rajasthan', 'India', '313001',
  24.5854, 73.6800, 6, 3, 3, 3,
  24000.00, 2000.00, 15.00, 25.00,
  1, 1, 4.98, 76, 92,
  1, 10, 10, NOW(), NOW()
),
(
  105, 10, 'Serene Tea Plantation Treehouse in the Clouds',
  'Nestled 30 feet above private tea estates in Munnar. Wake up to misty morning clouds, birds chirping, and aroma of fresh mountain tea. 100% eco-friendly luxury.',
  'treehouse', 'entire_place', 'Chinnakanal Tea Estate', 'Munnar', 'Kerala', 'India', '685618',
  10.0889, 77.0595, 3, 1, 2, 1,
  9500.00, 600.00, 5.00, 10.00,
  1, 1, 4.94, 28, 39,
  1, 10, 10, NOW(), NOW()
),
(
  106, 10, 'Bohemian Forest Cottage with Private Stream',
  'Quiet English-style stone cottage in Ooty with a perennial mountain stream flowing through the property. Flower gardens, fire pit, and wooden reading balconies.',
  'cottage', 'entire_place', 'Fern Hill Road', 'Ooty', 'Tamil Nadu', 'India', '643004',
  11.4102, 76.6950, 6, 2, 3, 2,
  7400.00, 700.00, 10.00, 15.00,
  0, 1, 4.88, 19, 27,
  1, 10, 10, NOW(), NOW()
),
(
  107, 10, 'Modern Minimalist Penthouse with Arabian Sea View',
  'Ultra-modern luxury penthouse overlooking Juhu beach. Floor-to-ceiling glass windows, automated smart home controls, and spacious rooftop terrace.',
  'flat', 'entire_place', 'Juhu Tara Road', 'Mumbai', 'Maharashtra', 'India', '400049',
  19.0988, 72.8264, 4, 2, 2, 2,
  16500.00, 1500.00, 8.00, 18.00,
  1, 1, 4.95, 37, 51,
  1, 10, 10, NOW(), NOW()
),
(
  108, 10, 'Riverside Spiritual Retreat on the Ganges',
  'Panoramic view of the sacred Ganges river in Tapovan. Yoga deck, soundproofing, fast Wi-Fi, and walking distance to Laxman Jhula and cafes.',
  'guest_house', 'entire_place', 'Badrinath Road, Tapovan', 'Rishikesh', 'Uttarakhand', 'India', '249192',
  30.1265, 78.3248, 4, 2, 2, 1,
  5200.00, 500.00, 10.00, 20.00,
  0, 1, 4.86, 24, 33,
  1, 10, 10, NOW(), NOW()
),
(
  109, 10, 'Sprawling Mango Grove Farmhouse with Private Pool',
  'Set on a 3-acre private mango orchard in Alibaug. 10 minutes from Mandwa jetty. Open lawn, barbecue grill, outdoor cabanas, and indoor games room.',
  'farmhouse', 'entire_place', 'Awas Beach Road', 'Alibaug', 'Maharashtra', 'India', '402201',
  18.7845, 72.8872, 12, 4, 6, 4,
  21000.00, 1800.00, 12.00, 22.00,
  1, 1, 4.97, 49, 71,
  1, 10, 10, NOW(), NOW()
),
(
  110, 10, 'Colonial British Villa overlooking Shimla Valleys',
  'Built in 1912, this colonial manor features antique fireplaces, bay windows, high ceilings, and sprawling gardens looking over the snow-clad peaks of the Pir Panjal range.',
  'villa', 'entire_place', 'Chhota Shimla', 'Shimla', 'Himachal Pradesh', 'India', '171002',
  31.0950, 77.1850, 8, 3, 4, 3,
  11800.00, 1000.00, 10.00, 18.00,
  0, 1, 4.91, 33, 48,
  1, 10, 10, NOW(), NOW()
)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  price_per_night = VALUES(price_per_night);

-- Insert Images for Sample Properties (3-4 images per property)
INSERT IGNORE INTO property_images (property_id, image_url, caption, display_order, is_cover, status_flag, created_at, updated_at) VALUES
-- 101 Lonavala
(101, 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80', 'Infinity pool overlooking valley', 0, 1, 1, NOW(), NOW()),
(101, 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80', 'Spacious open-concept living room', 1, 0, 1, NOW(), NOW()),
(101, 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80', 'Master bedroom with balcony', 2, 0, 1, NOW(), NOW()),
(101, 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', 'Night view of the deck', 3, 0, 1, NOW(), NOW()),

-- 102 Goa
(102, 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1200&q=80', 'Direct beach access frontage', 0, 1, 1, NOW(), NOW()),
(102, 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80', 'Outdoor sun lounge & pool', 1, 0, 1, NOW(), NOW()),
(102, 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80', 'Cozy seaside bedroom', 2, 0, 1, NOW(), NOW()),

-- 103 Manali
(103, 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80', 'Cedar wood cabin exterior in snow', 0, 1, 1, NOW(), NOW()),
(103, 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80', 'Indoor warm stone fireplace', 1, 0, 1, NOW(), NOW()),
(103, 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80', 'Bedroom with pine forest view', 2, 0, 1, NOW(), NOW()),

-- 104 Udaipur
(104, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80', 'Palace courtyard and lake view', 0, 1, 1, NOW(), NOW()),
(104, 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80', 'Regal Rajasthani bedroom suite', 1, 0, 1, NOW(), NOW()),
(104, 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80', 'Rooftop private dinner area', 2, 0, 1, NOW(), NOW()),

-- 105 Munnar
(105, 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80', 'Luxury treehouse in misty tea hills', 0, 1, 1, NOW(), NOW()),
(105, 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80', 'Cozy wooden loft bed', 1, 0, 1, NOW(), NOW()),

-- 106 Ooty
(106, 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80', 'Stone cottage with flower gardens', 0, 1, 1, NOW(), NOW()),
(106, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80', 'Warm reading corner with fireplace', 1, 0, 1, NOW(), NOW()),

-- 107 Mumbai
(107, 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80', 'Modern high-rise oceanview living', 0, 1, 1, NOW(), NOW()),
(107, 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80', 'Sleek luxury kitchen', 1, 0, 1, NOW(), NOW()),

-- 108 Rishikesh
(108, 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80', 'Riverside balcony overlooking Ganges', 0, 1, 1, NOW(), NOW()),
(108, 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80', 'Peaceful meditation space', 1, 0, 1, NOW(), NOW()),

-- 109 Alibaug
(109, 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80', 'Sprawling farmhouse & pool', 0, 1, 1, NOW(), NOW()),
(109, 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80', 'Poolside gazebo and lawn', 1, 0, 1, NOW(), NOW()),

-- 110 Shimla
(110, 'https://images.unsplash.com/photo-1600585152220-90363fe7e115?auto=format&fit=crop&w=1200&q=80', 'British colonial manor exterior', 0, 1, 1, NOW(), NOW()),
(110, 'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?auto=format&fit=crop&w=1200&q=80', 'Classic wooden dining hall', 1, 0, 1, NOW(), NOW());

-- Link properties to categories
INSERT IGNORE INTO property_categories (property_id, category_id, status_flag, created_at, updated_at) VALUES
(101, 2, 1, NOW(), NOW()), -- Amazing pools
(101, 6, 1, NOW(), NOW()), -- Amazing views
(101, 1, 1, NOW(), NOW()), -- Icons
(102, 3, 1, NOW(), NOW()), -- Beachfront
(102, 2, 1, NOW(), NOW()), -- Amazing pools
(103, 4, 1, NOW(), NOW()), -- Cabins
(103, 5, 1, NOW(), NOW()), -- Countryside
(104, 12, 1, NOW(), NOW()), -- Castles
(104, 8, 1, NOW(), NOW()), -- Lakefront
(104, 9, 1, NOW(), NOW()), -- Mansions
(105, 10, 1, NOW(), NOW()), -- Treehouses
(105, 5, 1, NOW(), NOW()), -- Countryside
(106, 5, 1, NOW(), NOW()), -- Countryside
(107, 1, 1, NOW(), NOW()), -- Icons
(107, 9, 1, NOW(), NOW()), -- Mansions
(108, 6, 1, NOW(), NOW()), -- Amazing views
(109, 7, 1, NOW(), NOW()), -- Farms
(109, 2, 1, NOW(), NOW()), -- Amazing pools
(110, 12, 1, NOW(), NOW()), -- Castles
(110, 6, 1, NOW(), NOW()); -- Amazing views

-- Link basic amenities to all sample properties
INSERT IGNORE INTO property_amenities (property_id, amenity_id, status_flag, created_at, updated_at) VALUES
(101, 1, 1, NOW(), NOW()), (101, 2, 1, NOW(), NOW()), (101, 3, 1, NOW(), NOW()), (101, 8, 1, NOW(), NOW()),
(102, 1, 1, NOW(), NOW()), (102, 3, 1, NOW(), NOW()), (102, 5, 1, NOW(), NOW()), (102, 8, 1, NOW(), NOW()),
(103, 1, 1, NOW(), NOW()), (103, 2, 1, NOW(), NOW()), (103, 3, 1, NOW(), NOW()), (103, 6, 1, NOW(), NOW()),
(104, 1, 1, NOW(), NOW()), (104, 3, 1, NOW(), NOW()), (104, 5, 1, NOW(), NOW()), (104, 7, 1, NOW(), NOW()),
(105, 1, 1, NOW(), NOW()), (105, 3, 1, NOW(), NOW()), (105, 10, 1, NOW(), NOW()),
(106, 1, 1, NOW(), NOW()), (106, 3, 1, NOW(), NOW()), (106, 6, 1, NOW(), NOW()),
(107, 1, 1, NOW(), NOW()), (107, 3, 1, NOW(), NOW()), (107, 5, 1, NOW(), NOW()), (107, 7, 1, NOW(), NOW()),
(108, 1, 1, NOW(), NOW()), (108, 2, 1, NOW(), NOW()), (108, 3, 1, NOW(), NOW()),
(109, 1, 1, NOW(), NOW()), (109, 3, 1, NOW(), NOW()), (109, 8, 1, NOW(), NOW()), (109, 10, 1, NOW(), NOW()),
(110, 1, 1, NOW(), NOW()), (110, 3, 1, NOW(), NOW()), (110, 6, 1, NOW(), NOW()), (110, 10, 1, NOW(), NOW());
