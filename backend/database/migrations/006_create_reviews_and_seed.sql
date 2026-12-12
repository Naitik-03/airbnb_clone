-- Migration 006: Create reviews table and seed realistic traveler reviews
USE airbnb_clone;

CREATE TABLE IF NOT EXISTS reviews (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  property_id BIGINT UNSIGNED NOT NULL,
  reviewer_id BIGINT UNSIGNED NOT NULL,
  booking_id BIGINT UNSIGNED NULL,
  review_type ENUM('guest_to_property', 'host_to_guest') NOT NULL DEFAULT 'guest_to_property',
  overall_rating DECIMAL(3,2) NOT NULL DEFAULT 5.00,
  cleanliness_rating TINYINT NULL DEFAULT 5,
  accuracy_rating TINYINT NULL DEFAULT 5,
  communication_rating TINYINT NULL DEFAULT 5,
  location_rating TINYINT NULL DEFAULT 5,
  check_in_rating TINYINT NULL DEFAULT 5,
  value_rating TINYINT NULL DEFAULT 5,
  review_text TEXT NOT NULL,
  host_response TEXT NULL,
  host_response_date DATETIME NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  status_flag TINYINT(1) NOT NULL DEFAULT 1,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_reviews_property (property_id),
  INDEX idx_reviews_reviewer (reviewer_id),
  INDEX idx_reviews_status (status_flag),
  INDEX idx_reviews_rating (overall_rating),
  CONSTRAINT fk_reviews_property FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_reviews_reviewer FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Ensure a reviewer user exists
INSERT IGNORE INTO users (
  id, first_name, last_name, email, phone, password_hash,
  role, is_host, is_superhost, is_verified,
  status_flag, created_at, updated_at
) VALUES (
  20, 'Priya', 'Sharma', 'priya.guest@airbnbclone.in', '+919811122233',
  '$2a$10$a6VCBJFXFsEgQnhSbgfdve5JVuXWeuOl0lldTjsFw2RrRhpN9c.ce',
  'guest', 0, 0, 1,
  1, NOW(), NOW()
),
(
  21, 'Arjun', 'Mehta', 'arjun.guest@airbnbclone.in', '+919833344455',
  '$2a$10$a6VCBJFXFsEgQnhSbgfdve5JVuXWeuOl0lldTjsFw2RrRhpN9c.ce',
  'guest', 0, 0, 1,
  1, NOW(), NOW()
);

-- Seed realistic reviews for properties
INSERT IGNORE INTO reviews (
  id, property_id, reviewer_id, overall_rating,
  cleanliness_rating, accuracy_rating, communication_rating, location_rating, check_in_rating, value_rating,
  review_text, status_flag, created_at, updated_at
) VALUES
(
  1, 101, 20, 5.00, 5, 5, 5, 5, 5, 5,
  'The Glass House exceeded our expectations! Waking up to the morning mist over the valley from the infinity pool was an unforgettable experience. Rajesh was an amazing host, always quick to respond.',
  1, DATE_SUB(NOW(), INTERVAL 14 DAY), DATE_SUB(NOW(), INTERVAL 14 DAY)
),
(
  2, 101, 21, 4.90, 5, 5, 5, 5, 5, 4,
  'Spectacular cliffside architecture and pristine cleanliness. The heated pool in the evening was a delight. Highly recommended for families and groups looking for quiet luxury.',
  1, DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)
),
(
  3, 102, 20, 5.00, 5, 5, 5, 5, 5, 5,
  'Step directly onto the sand! The Candolim beach villa is right by the water, peaceful yet close enough to beach shacks. The private plunge pool was super clean.',
  1, DATE_SUB(NOW(), INTERVAL 20 DAY), DATE_SUB(NOW(), INTERVAL 20 DAY)
),
(
  4, 103, 21, 4.85, 5, 5, 5, 4, 5, 5,
  'Cozy wooden cabin nestled among towering apple trees in Old Manali. The fireplace kept us warm during chilly nights. Fast Wi-Fi for remote work!',
  1, DATE_SUB(NOW(), INTERVAL 8 DAY), DATE_SUB(NOW(), INTERVAL 8 DAY)
),
(
  5, 104, 20, 5.00, 5, 5, 5, 5, 5, 5,
  'Felt like living in royalty. Watching sunset over Lake Pichola from the private rooftop dinner terrace was truly magical.',
  1, DATE_SUB(NOW(), INTERVAL 12 DAY), DATE_SUB(NOW(), INTERVAL 12 DAY)
),
(
  6, 105, 21, 4.95, 5, 5, 5, 5, 5, 5,
  'Surreal treehouse experience in Munnar. Surrounded by tea gardens and singing birds every morning. Truly tranquil.',
  1, DATE_SUB(NOW(), INTERVAL 18 DAY), DATE_SUB(NOW(), INTERVAL 18 DAY)
);
