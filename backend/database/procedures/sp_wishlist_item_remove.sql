DROP PROCEDURE IF EXISTS sp_wishlist_item_remove;
DELIMITER $$
CREATE PROCEDURE sp_wishlist_item_remove(
  IN p_wishlist_id BIGINT UNSIGNED,
  IN p_property_id BIGINT UNSIGNED,
  IN p_updated_by  BIGINT UNSIGNED
)
BEGIN
  UPDATE wishlist_items
  SET status_flag = 0,
      updated_by = p_updated_by,
      updated_at = NOW()
  WHERE wishlist_id = p_wishlist_id
    AND property_id = p_property_id;

  UPDATE wishlists
  SET updated_at = NOW()
  WHERE id = p_wishlist_id;

  SELECT ROW_COUNT() AS affected_rows;
END$$
DELIMITER ;
