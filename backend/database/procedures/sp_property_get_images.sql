DROP PROCEDURE IF EXISTS sp_property_get_images;
DELIMITER $$
CREATE PROCEDURE sp_property_get_images(
  IN p_property_id BIGINT UNSIGNED
)
BEGIN
  SELECT
    id,
    property_id,
    image_url,
    caption,
    display_order,
    is_cover,
    created_at
  FROM property_images
  WHERE property_id = p_property_id
    AND status_flag = 1
  ORDER BY is_cover DESC, display_order ASC, id ASC;
END$$
DELIMITER ;
