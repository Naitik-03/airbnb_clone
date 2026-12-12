DROP PROCEDURE IF EXISTS sp_wishlist_list_by_user;
DELIMITER $$
CREATE PROCEDURE sp_wishlist_list_by_user(
  IN p_user_id BIGINT UNSIGNED
)
BEGIN
  SELECT
    w.id,
    w.user_id,
    w.name,
    w.privacy,
    w.created_at,
    w.updated_at,
    COUNT(wi.id) AS items_count,
    (
      SELECT pi.image_url
      FROM wishlist_items wi2
      INNER JOIN property_images pi ON wi2.property_id = pi.property_id AND pi.status_flag = 1
      WHERE wi2.wishlist_id = w.id AND wi2.status_flag = 1
      ORDER BY wi2.id DESC, pi.is_cover DESC, pi.display_order ASC
      LIMIT 1
    ) AS cover_image
  FROM wishlists w
  LEFT JOIN wishlist_items wi ON w.id = wi.wishlist_id AND wi.status_flag = 1
  WHERE w.user_id = p_user_id
    AND w.status_flag = 1
  GROUP BY w.id
  ORDER BY w.updated_at DESC;
END$$
DELIMITER ;
