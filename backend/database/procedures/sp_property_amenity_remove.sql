DROP PROCEDURE IF EXISTS sp_property_amenity_remove;
DELIMITER $$
CREATE PROCEDURE sp_property_amenity_remove(
  IN p_property_id BIGINT UNSIGNED,
  IN p_amenity_id  BIGINT UNSIGNED,
  IN p_updated_by  BIGINT UNSIGNED
)
BEGIN
  UPDATE property_amenities
     SET status_flag = 0,
         updated_by  = p_updated_by,
         updated_at  = NOW()
   WHERE property_id = p_property_id
     AND amenity_id = p_amenity_id
     AND status_flag = 1;

  SELECT ROW_COUNT() AS affected_rows;
END$$
DELIMITER ;
