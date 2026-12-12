DROP PROCEDURE IF EXISTS sp_wishlist_item_add;
DELIMITER $$
CREATE PROCEDURE sp_wishlist_item_add(
  IN p_wishlist_id BIGINT UNSIGNED,
  IN p_property_id BIGINT UNSIGNED,
  IN p_created_by  BIGINT UNSIGNED
)
BEGIN
  INSERT INTO wishlist_items (
    wishlist_id,
    property_id,
    status_flag,
    created_by,
    updated_by,
    created_at,
    updated_at
  ) VALUES (
    p_wishlist_id,
    p_property_id,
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

  UPDATE wishlists
  SET updated_at = NOW()
  WHERE id = p_wishlist_id;

  SELECT *
  FROM wishlist_items
  WHERE wishlist_id = p_wishlist_id
    AND property_id = p_property_id;
END$$
DELIMITER ;
