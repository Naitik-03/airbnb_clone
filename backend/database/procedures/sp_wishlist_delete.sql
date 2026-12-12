DROP PROCEDURE IF EXISTS sp_wishlist_delete;
DELIMITER $$
CREATE PROCEDURE sp_wishlist_delete(
  IN p_wishlist_id BIGINT UNSIGNED,
  IN p_user_id     BIGINT UNSIGNED,
  IN p_updated_by  BIGINT UNSIGNED
)
BEGIN
  UPDATE wishlists
  SET status_flag = 0,
      updated_by = p_updated_by,
      updated_at = NOW()
  WHERE id = p_wishlist_id
    AND user_id = p_user_id;

  UPDATE wishlist_items
  SET status_flag = 0,
      updated_by = p_updated_by,
      updated_at = NOW()
  WHERE wishlist_id = p_wishlist_id;

  SELECT ROW_COUNT() AS affected_rows;
END$$
DELIMITER ;
