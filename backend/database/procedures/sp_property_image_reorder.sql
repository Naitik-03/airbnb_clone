DROP PROCEDURE IF EXISTS sp_property_image_reorder;
DELIMITER $$
CREATE PROCEDURE sp_property_image_reorder(
  IN p_image_id      BIGINT UNSIGNED,
  IN p_display_order INT,
  IN p_is_cover      TINYINT(1),
  IN p_updated_by    BIGINT UNSIGNED
)
BEGIN
  DECLARE v_prop_id BIGINT UNSIGNED;

  SELECT property_id INTO v_prop_id
  FROM property_images
  WHERE id = p_image_id;

  IF p_is_cover = 1 AND v_prop_id IS NOT NULL THEN
    UPDATE property_images
       SET is_cover = 0,
           updated_by = p_updated_by,
           updated_at = NOW()
     WHERE property_id = v_prop_id
       AND status_flag = 1;
  END IF;

  UPDATE property_images
     SET display_order = IFNULL(p_display_order, display_order),
         is_cover      = IFNULL(p_is_cover, is_cover),
         updated_by    = p_updated_by,
         updated_at    = NOW()
   WHERE id = p_image_id
     AND status_flag = 1;

  SELECT ROW_COUNT() AS affected_rows;
END$$
DELIMITER ;
