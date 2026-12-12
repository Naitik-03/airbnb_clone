-- Migration 008: Create wishlists, wishlist_items, conversations, and messages tables
USE airbnb_clone;

-- 1. Ensure reviewee_id and private_feedback in reviews table
SET @exist_reviewee := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'airbnb_clone' AND table_name = 'reviews' AND column_name = 'reviewee_id');
SET @sql_reviewee := IF(@exist_reviewee = 0, 'ALTER TABLE reviews ADD COLUMN reviewee_id BIGINT UNSIGNED NULL AFTER reviewer_id;', 'SELECT 1;');
PREPARE stmt FROM @sql_reviewee;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @exist_feedback := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'airbnb_clone' AND table_name = 'reviews' AND column_name = 'private_feedback');
SET @sql_feedback := IF(@exist_feedback = 0, 'ALTER TABLE reviews ADD COLUMN private_feedback TEXT NULL AFTER review_text;', 'SELECT 1;');
PREPARE stmt2 FROM @sql_feedback;
EXECUTE stmt2;
DEALLOCATE PREPARE stmt2;

-- 2. Wishlists table
CREATE TABLE IF NOT EXISTS wishlists (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(100) NOT NULL,
  privacy ENUM('private', 'shared') NOT NULL DEFAULT 'private',
  status_flag TINYINT(1) NOT NULL DEFAULT 1,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_wishlists_user (user_id),
  INDEX idx_wishlists_status (status_flag),
  CONSTRAINT fk_wishlists_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Wishlist Items junction table
CREATE TABLE IF NOT EXISTS wishlist_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  wishlist_id BIGINT UNSIGNED NOT NULL,
  property_id BIGINT UNSIGNED NOT NULL,
  status_flag TINYINT(1) NOT NULL DEFAULT 1,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  UNIQUE KEY uq_wishlist_property (wishlist_id, property_id),
  INDEX idx_witems_wishlist (wishlist_id),
  INDEX idx_witems_property (property_id),
  INDEX idx_witems_status (status_flag),
  CONSTRAINT fk_witems_wishlist FOREIGN KEY (wishlist_id) REFERENCES wishlists(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_witems_property FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Conversations table
CREATE TABLE IF NOT EXISTS conversations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  property_id BIGINT UNSIGNED NULL,
  booking_id BIGINT UNSIGNED NULL,
  guest_id BIGINT UNSIGNED NOT NULL,
  host_id BIGINT UNSIGNED NOT NULL,
  last_message_text VARCHAR(500) NULL,
  last_message_at DATETIME NULL,
  status_flag TINYINT(1) NOT NULL DEFAULT 1,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_conv_guest (guest_id),
  INDEX idx_conv_host (host_id),
  INDEX idx_conv_prop (property_id),
  INDEX idx_conv_status (status_flag),
  CONSTRAINT fk_conv_guest FOREIGN KEY (guest_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_conv_host FOREIGN KEY (host_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_conv_property FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_conv_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Messages table
CREATE TABLE IF NOT EXISTS messages (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  conversation_id BIGINT UNSIGNED NOT NULL,
  sender_id BIGINT UNSIGNED NOT NULL,
  message_text TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  read_at DATETIME NULL,
  message_type ENUM('text', 'booking_inquiry', 'booking_confirmed', 'booking_cancelled', 'system') NOT NULL DEFAULT 'text',
  status_flag TINYINT(1) NOT NULL DEFAULT 1,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_msg_conv (conversation_id),
  INDEX idx_msg_sender (sender_id),
  INDEX idx_msg_read (is_read),
  INDEX idx_msg_status (status_flag),
  CONSTRAINT fk_msg_conv FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_msg_sender FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
