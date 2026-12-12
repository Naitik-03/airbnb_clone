DROP PROCEDURE IF EXISTS sp_property_availability_set;
DELIMITER $$
CREATE PROCEDURE sp_property_availability_set(
  IN p_property_id   BIGINT UNSIGNED,
  IN p_date          DATE,
  IN p_is_available  TINYINT(1),
  IN p_custom_price  DECIMAL(10,2),
  IN p_updated_by    BIGINT UNSIGNED
)
BEGIN
  INSERT INTO property_availability (
    property_id,
    date,
    is_available,
    custom_price,
    status_flag,
    created_by,
    updated_by,
    created_at,
    updated_at
  ) VALUES (
    p_property_id,
    p_date,
    IFNULL(p_is_available, 1),
    p_custom_price,
    1,
    p_updated_by,
    p_updated_by,
    NOW(),
    NOW()
  )
  ON DUPLICATE KEY UPDATE
    is_available = IFNULL(p_is_available, is_available),
    custom_price = IFNULL(p_custom_price, custom_price),
    status_flag = 1,
    updated_by = p_updated_by,
    updated_at = NOW();

  SELECT ROW_COUNT() AS affected_rows;
END$$
DELIMITER ;
