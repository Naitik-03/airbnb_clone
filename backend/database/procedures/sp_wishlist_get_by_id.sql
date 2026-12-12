DROP PROCEDURE IF EXISTS sp_wishlist_get_by_id;
DELIMITER $$
CREATE PROCEDURE sp_wishlist_get_by_id(
  IN p_wishlist_id BIGINT UNSIGNED,
  IN p_user_id     BIGINT UNSIGNED
)
BEGIN
  -- 1. Wishlist Details
  SELECT
    w.*,
    COUNT(wi.id) AS items_count
  FROM wishlists w
  LEFT JOIN wishlist_items wi ON w.id = wi.wishlist_id AND wi.status_flag = 1
  WHERE w.id = p_wishlist_id
    AND w.status_flag = 1
    AND (w.user_id = p_user_id OR w.privacy = 'shared')
  GROUP BY w.id
  LIMIT 1;

  -- 2. Properties in Wishlist
  SELECT
    p.id,
    p.title,
    p.property_type,
    p.place_type,
    p.city,
    p.state,
    p.country,
    p.price_per_night,
    p.avg_rating,
    p.total_reviews,
    p.is_featured,
    wi.created_at AS added_to_wishlist_at,
    (
      SELECT pi.image_url
      FROM property_images pi
      WHERE pi.property_id = p.id AND pi.status_flag = 1
      ORDER BY pi.is_cover DESC, pi.display_order ASC, pi.id ASC
      LIMIT 1
    ) AS cover_image
  FROM wishlist_items wi
  INNER JOIN properties p ON wi.property_id = p.id AND p.status_flag = 1
  WHERE wi.wishlist_id = p_wishlist_id
    AND wi.status_flag = 1
  ORDER BY wi.id DESC;
END$$
DELIMITER ;
