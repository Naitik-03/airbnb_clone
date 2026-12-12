DROP PROCEDURE IF EXISTS sp_wishlist_check_property;
DELIMITER $$
CREATE PROCEDURE sp_wishlist_check_property(
  IN p_user_id     BIGINT UNSIGNED,
  IN p_property_id BIGINT UNSIGNED
)
BEGIN
  SELECT
    w.id AS wishlist_id,
    w.name AS wishlist_name
  FROM wishlists w
  INNER JOIN wishlist_items wi ON w.id = wi.wishlist_id AND wi.status_flag = 1
  WHERE w.user_id = p_user_id
    AND w.status_flag = 1
    AND wi.property_id = p_property_id;
END$$
DELIMITER ;
