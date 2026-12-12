DROP PROCEDURE IF EXISTS sp_property_category_add;
DELIMITER $$
CREATE PROCEDURE sp_property_category_add(
  IN p_property_id BIGINT UNSIGNED,
  IN p_category_id BIGINT UNSIGNED,
  IN p_created_by  BIGINT UNSIGNED
)
BEGIN
  INSERT INTO property_categories (
    property_id,
    category_id,
    status_flag,
    created_by,
    updated_by,
    created_at,
    updated_at
  ) VALUES (
    p_property_id,
    p_category_id,
    1,
    p_created_by,
    p_created_by,
    NOW(),
    NOW()
  )
  ON DUPLICATE KEY UPDATE
    status_flag = 1,
    updated_by = p_created_by,
    updated_at = NOW();

  SELECT ROW_COUNT() AS affected_rows;
END$$
DELIMITER ;
