DROP PROCEDURE IF EXISTS sp_property_image_add;
DELIMITER $$
CREATE PROCEDURE sp_property_image_add(
  IN p_property_id   BIGINT UNSIGNED,
  IN p_image_url     VARCHAR(500),
  IN p_caption       VARCHAR(255),
  IN p_display_order INT,
  IN p_is_cover      TINYINT(1),
  IN p_created_by    BIGINT UNSIGNED
)
BEGIN
  DECLARE v_new_image_id BIGINT UNSIGNED;

  -- If marked as cover image, reset other cover images for this property
  IF p_is_cover = 1 THEN
    UPDATE property_images
       SET is_cover = 0,
           updated_by = p_created_by,
           updated_at = NOW()
     WHERE property_id = p_property_id
       AND status_flag = 1;
  END IF;

  INSERT INTO property_images (
    property_id,
    image_url,
    caption,
    display_order,
    is_cover,
    status_flag,
    created_by,
    updated_by,
    created_at,
    updated_at
  ) VALUES (
    p_property_id,
    p_image_url,
    p_caption,
    IFNULL(p_display_order, 0),
    IFNULL(p_is_cover, 0),
    1,
    p_created_by,
    p_created_by,
    NOW(),
    NOW()
  );

  SET v_new_image_id = LAST_INSERT_ID();

  SELECT
    id,
    property_id,
    image_url,
    caption,
    display_order,
    is_cover,
    status_flag,
    created_at,
    updated_at
  FROM property_images
  WHERE id = v_new_image_id;
END$$
DELIMITER ;
