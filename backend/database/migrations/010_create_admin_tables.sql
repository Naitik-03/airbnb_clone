-- Migration 010: Create admin management tables & default seed

USE airbnb_clone;

-- 1. Site Settings table
CREATE TABLE IF NOT EXISTS site_settings (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(100) NOT NULL UNIQUE,
  setting_value TEXT NOT NULL,
  setting_group VARCHAR(50) NOT NULL DEFAULT 'general',
  status_flag TINYINT(1) NOT NULL DEFAULT 1,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_settings_group (setting_group),
  INDEX idx_settings_status (status_flag)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Static Pages table
CREATE TABLE IF NOT EXISTS static_pages (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(100) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  content LONGTEXT NOT NULL,
  status_flag TINYINT(1) NOT NULL DEFAULT 1,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_pages_slug (slug),
  INDEX idx_pages_status (status_flag)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Homepage Banners table
CREATE TABLE IF NOT EXISTS homepage_banners (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  subtitle VARCHAR(255) NULL,
  image_url VARCHAR(500) NOT NULL,
  link_url VARCHAR(500) NULL,
  display_order INT NOT NULL DEFAULT 0,
  status_flag TINYINT(1) NOT NULL DEFAULT 1,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_banners_order (display_order),
  INDEX idx_banners_status (status_flag)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Reports Cache table
CREATE TABLE IF NOT EXISTS reports (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  report_type VARCHAR(50) NOT NULL,
  report_date DATE NOT NULL,
  data_json JSON NOT NULL,
  status_flag TINYINT(1) NOT NULL DEFAULT 1,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_reports_type_date (report_type, report_date),
  INDEX idx_reports_status (status_flag)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Seed default admin user (email: admin@airbnbclone.in, pass: Password123!)
INSERT INTO users (
  email,
  password_hash,
  first_name,
  last_name,
  phone,
  country,
  is_host,
  is_superhost,
  is_verified,
  role,
  status_flag,
  created_at,
  updated_at
) VALUES (
  'admin@airbnbclone.in',
  '$2a$10$a6VCBJFXFsEgQnhSbgfdve5JVuXWeuOl0lldTjsFw2RrRhpN9c.ce',
  'Admin',
  'System',
  '+919876543210',
  'India',
  0,
  0,
  1,
  'admin',
  1,
  NOW(),
  NOW()
)
ON DUPLICATE KEY UPDATE
  role = 'admin',
  password_hash = '$2a$10$a6VCBJFXFsEgQnhSbgfdve5JVuXWeuOl0lldTjsFw2RrRhpN9c.ce',
  status_flag = 1,
  updated_at = NOW();

-- 6. Seed default site settings
INSERT IGNORE INTO site_settings (setting_key, setting_value, setting_group, status_flag, created_at, updated_at) VALUES
('site_name', 'Airbnb India', 'general', 1, NOW(), NOW()),
('site_tagline', 'Vacation Homes & Experiences Across India', 'general', 1, NOW(), NOW()),
('commission_percent', '14.00', 'finance', 1, NOW(), NOW()),
('cleaning_fee_tax_percent', '18.00', 'finance', 1, NOW(), NOW()),
('support_email', 'support@airbnbclone.in', 'general', 1, NOW(), NOW()),
('currency_symbol', '₹', 'general', 1, NOW(), NOW()),
('default_currency', 'INR', 'general', 1, NOW(), NOW()),
('enable_instant_book', 'true', 'booking', 1, NOW(), NOW()),
('email_welcome_template', 'Welcome to Airbnb India! Explore unique stays and unforgettable travel experiences.', 'email', 1, NOW(), NOW()),
('email_booking_confirmed_template', 'Your stay has been confirmed! We wish you a safe and memorable journey.', 'email', 1, NOW(), NOW());

-- 7. Seed default static pages
INSERT IGNORE INTO static_pages (slug, title, content, status_flag, created_at, updated_at) VALUES
('about-us', 'About Airbnb India', 'Airbnb India connects travelers with unique homes, villas, cottages, and experiences across the country, empowering hosts and providing authentic stays.', 1, NOW(), NOW()),
('terms', 'Terms of Service', 'By accessing or using Airbnb India, you agree to comply with our Terms of Service regarding bookings, host responsibilities, cancellations, and user conduct.', 1, NOW(), NOW()),
('privacy', 'Privacy Policy', 'Airbnb India values your privacy and is dedicated to protecting your personal information and financial transaction security.', 1, NOW(), NOW()),
('cancellation-policy', 'Cancellation Policies', 'Airbnb offers Flexible, Moderate, and Strict cancellation tiers to ensure clear transparency between guests and hosts.', 1, NOW(), NOW());

-- 8. Seed sample homepage banners
INSERT IGNORE INTO homepage_banners (title, subtitle, image_url, link_url, display_order, status_flag, created_at, updated_at) VALUES
('Explore Incredible India', 'From royal palaces of Rajasthan to serene backwaters of Kerala', 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1600&q=80', '/search?location=India', 1, 1, NOW(), NOW()),
('Summer Mountain Retreats', 'Breathe fresh Himalayan air in Manali, Shimla and Mussoorie', 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80', '/search?location=Himachal', 2, 1, NOW(), NOW());
