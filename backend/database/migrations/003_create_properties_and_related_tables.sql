-- Migration 003: Create categories, amenities, properties, and junction tables
USE airbnb_clone;

-- 1. Categories table
CREATE TABLE IF NOT EXISTS categories (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  icon_url VARCHAR(500) NULL,
  display_order INT NOT NULL DEFAULT 0,
  status_flag TINYINT(1) NOT NULL DEFAULT 1,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_categories_slug (slug),
  INDEX idx_categories_status (status_flag),
  INDEX idx_categories_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Amenities table
CREATE TABLE IF NOT EXISTS amenities (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  icon_name VARCHAR(100) NULL,
  category_group VARCHAR(50) NOT NULL DEFAULT 'essentials',
  status_flag TINYINT(1) NOT NULL DEFAULT 1,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_amenities_group (category_group),
  INDEX idx_amenities_status (status_flag)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Properties table
CREATE TABLE IF NOT EXISTS properties (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  host_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  property_type ENUM(
    'house', 'flat', 'guest_house', 'hotel', 'villa', 'cabin',
    'cottage', 'farmhouse', 'boat', 'treehouse', 'tent',
    'castle', 'dome', 'cave', 'tower'
  ) NOT NULL DEFAULT 'house',
  place_type ENUM('entire_place', 'private_room', 'shared_room') NOT NULL DEFAULT 'entire_place',
  address_line1 VARCHAR(255) NOT NULL,
  address_line2 VARCHAR(255) NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  country VARCHAR(100) NOT NULL DEFAULT 'India',
  pincode VARCHAR(10) NOT NULL,
  latitude DECIMAL(10,8) NULL,
  longitude DECIMAL(11,8) NULL,
  max_guests INT NOT NULL DEFAULT 1,
  bedrooms INT NOT NULL DEFAULT 1,
  beds INT NOT NULL DEFAULT 1,
  bathrooms INT NOT NULL DEFAULT 1,
  price_per_night DECIMAL(10,2) NOT NULL,
  cleaning_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  service_fee_percent DECIMAL(5,2) NOT NULL DEFAULT 14.00,
  weekly_discount DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  monthly_discount DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  currency VARCHAR(3) NOT NULL DEFAULT 'INR',
  check_in_time TIME NOT NULL DEFAULT '14:00:00',
  check_out_time TIME NOT NULL DEFAULT '11:00:00',
  min_nights INT NOT NULL DEFAULT 1,
  max_nights INT NOT NULL DEFAULT 365,
  cancellation_policy ENUM('flexible', 'moderate', 'strict') NOT NULL DEFAULT 'moderate',
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_approved TINYINT(1) NOT NULL DEFAULT 0,
  avg_rating DECIMAL(3,2) NOT NULL DEFAULT 0.00,
  total_reviews INT NOT NULL DEFAULT 0,
  total_bookings INT NOT NULL DEFAULT 0,
  status_flag TINYINT(1) NOT NULL DEFAULT 1,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_properties_host (host_id),
  INDEX idx_properties_city (city),
  INDEX idx_properties_state (state),
  INDEX idx_properties_type (property_type),
  INDEX idx_properties_place (place_type),
  INDEX idx_properties_price (price_per_night),
  INDEX idx_properties_featured (is_featured),
  INDEX idx_properties_status (status_flag),
  CONSTRAINT fk_properties_host FOREIGN KEY (host_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Property Images table
CREATE TABLE IF NOT EXISTS property_images (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  property_id BIGINT UNSIGNED NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  caption VARCHAR(255) NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_cover TINYINT(1) NOT NULL DEFAULT 0,
  status_flag TINYINT(1) NOT NULL DEFAULT 1,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_pimages_prop (property_id),
  INDEX idx_pimages_status (status_flag),
  CONSTRAINT fk_pimages_property FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Property Amenities junction table
CREATE TABLE IF NOT EXISTS property_amenities (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  property_id BIGINT UNSIGNED NOT NULL,
  amenity_id BIGINT UNSIGNED NOT NULL,
  status_flag TINYINT(1) NOT NULL DEFAULT 1,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  UNIQUE KEY uq_property_amenity (property_id, amenity_id),
  INDEX idx_pamenities_prop (property_id),
  INDEX idx_pamenities_amenity (amenity_id),
  INDEX idx_pamenities_status (status_flag),
  CONSTRAINT fk_pamenities_prop FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_pamenities_amenity FOREIGN KEY (amenity_id) REFERENCES amenities(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Property Categories junction table
CREATE TABLE IF NOT EXISTS property_categories (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  property_id BIGINT UNSIGNED NOT NULL,
  category_id BIGINT UNSIGNED NOT NULL,
  status_flag TINYINT(1) NOT NULL DEFAULT 1,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  UNIQUE KEY uq_property_category (property_id, category_id),
  INDEX idx_pcategories_prop (property_id),
  INDEX idx_pcategories_cat (category_id),
  INDEX idx_pcategories_status (status_flag),
  CONSTRAINT fk_pcategories_prop FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_pcategories_cat FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. House Rules table
CREATE TABLE IF NOT EXISTS house_rules (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  property_id BIGINT UNSIGNED NOT NULL,
  rule_text VARCHAR(500) NOT NULL,
  status_flag TINYINT(1) NOT NULL DEFAULT 1,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_hrules_prop (property_id),
  INDEX idx_hrules_status (status_flag),
  CONSTRAINT fk_hrules_prop FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Property Availability table
CREATE TABLE IF NOT EXISTS property_availability (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  property_id BIGINT UNSIGNED NOT NULL,
  date DATE NOT NULL,
  is_available TINYINT(1) NOT NULL DEFAULT 1,
  custom_price DECIMAL(10,2) NULL,
  status_flag TINYINT(1) NOT NULL DEFAULT 1,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  UNIQUE KEY uq_prop_date (property_id, date),
  INDEX idx_pavail_prop_date (property_id, date),
  INDEX idx_pavail_status (status_flag),
  CONSTRAINT fk_pavail_prop FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
