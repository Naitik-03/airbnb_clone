DROP PROCEDURE IF EXISTS sp_admin_listing_toggle_featured;
DELIMITER $$
CREATE PROCEDURE sp_admin_listing_toggle_featured(
  IN p_property_id BIGINT UNSIGNED,
  IN p_is_featured TINYINT(1),
  IN p_updated_by  BIGINT UNSIGNED
)
BEGIN
  UPDATE properties
  SET is_featured = p_is_featured,
      updated_by = p_updated_by,
      updated_at = NOW()
  WHERE id = p_property_id;

  SELECT
    ROW_COUNT() AS affected_rows,
    p_property_id AS property_id,
    p_is_featured AS is_featured;
END$$
DELIMITER ;
