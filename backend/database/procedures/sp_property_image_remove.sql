DROP PROCEDURE IF EXISTS sp_property_image_remove;
DELIMITER $$
CREATE PROCEDURE sp_property_image_remove(
  IN p_image_id    BIGINT UNSIGNED,
  IN p_updated_by  BIGINT UNSIGNED
)
BEGIN
  UPDATE property_images
     SET status_flag = 0,
         updated_by  = p_updated_by,
         updated_at  = NOW()
   WHERE id = p_image_id
     AND status_flag = 1;

  SELECT ROW_COUNT() AS affected_rows;
END$$
DELIMITER ;
