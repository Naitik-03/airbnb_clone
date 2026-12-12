DROP PROCEDURE IF EXISTS sp_admin_listing_approve;
DELIMITER $$
CREATE PROCEDURE sp_admin_listing_approve(
  IN p_property_id BIGINT UNSIGNED,
  IN p_is_approved TINYINT(1),
  IN p_updated_by  BIGINT UNSIGNED
)
BEGIN
  UPDATE properties
  SET is_approved = p_is_approved,
      updated_by = p_updated_by,
      updated_at = NOW()
  WHERE id = p_property_id;

  SELECT
    ROW_COUNT() AS affected_rows,
    p_property_id AS property_id,
    p_is_approved AS is_approved;
END$$
DELIMITER ;
