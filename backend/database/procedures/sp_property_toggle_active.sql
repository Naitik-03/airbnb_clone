DROP PROCEDURE IF EXISTS sp_property_toggle_active;
DELIMITER $$
CREATE PROCEDURE sp_property_toggle_active(
  IN p_property_id BIGINT UNSIGNED,
  IN p_host_id     BIGINT UNSIGNED,
  IN p_is_active   TINYINT(1),
  IN p_updated_by  BIGINT UNSIGNED
)
BEGIN
  UPDATE properties
  SET is_active = p_is_active,
      updated_by = p_updated_by,
      updated_at = NOW()
  WHERE id = p_property_id
    AND host_id = p_host_id
    AND status_flag = 1;

  SELECT
    ROW_COUNT() AS affected_rows,
    p_property_id AS property_id,
    p_is_active AS is_active;
END$$
DELIMITER ;
