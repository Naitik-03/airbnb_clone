-- Migration 009: Add is_active column to properties table for host listing lifecycle management

SET @col_exists = (
  SELECT COUNT(*)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'properties'
    AND COLUMN_NAME = 'is_active'
);

SET @sql_stmt = IF(
  @col_exists = 0,
  'ALTER TABLE properties ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1 AFTER is_approved, ADD INDEX idx_properties_is_active (is_active);',
  'SELECT 1;'
);

PREPARE stmt FROM @sql_stmt;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
