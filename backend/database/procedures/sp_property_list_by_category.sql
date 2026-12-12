DROP PROCEDURE IF EXISTS sp_property_list_by_category;
DELIMITER $$
CREATE PROCEDURE sp_property_list_by_category(
  IN p_category_slug VARCHAR(100),
  IN p_limit         INT,
  IN p_offset        INT
)
BEGIN
  DECLARE v_limit  INT;
  DECLARE v_offset INT;

  SET v_limit  = IFNULL(p_limit, 24);
  SET v_offset = IFNULL(p_offset, 0);

  SELECT
    p.id,
    p.host_id,
    p.title,
    p.description,
    p.property_type,
    p.place_type,
    p.city,
    p.state,
    p.country,
    p.price_per_night,
    p.cleaning_fee,
    p.max_guests,
    p.bedrooms,
    p.beds,
    p.bathrooms,
    p.is_featured,
    p.is_approved,
    p.avg_rating,
    p.total_reviews,
    p.status_flag,
    p.created_at,
    (
      SELECT GROUP_CONCAT(pi.image_url ORDER BY pi.is_cover DESC, pi.display_order ASC, pi.id ASC SEPARATOR '|||')
      FROM property_images pi
      WHERE pi.property_id = p.id
        AND pi.status_flag = 1
    ) AS image_urls
  FROM properties p
  INNER JOIN property_categories pc ON p.id = pc.property_id AND pc.status_flag = 1
  INNER JOIN categories c ON pc.category_id = c.id AND c.status_flag = 1
  WHERE p.status_flag = 1
    AND p.is_approved = 1
    AND c.slug = LOWER(TRIM(p_category_slug))
  ORDER BY p.is_featured DESC, p.avg_rating DESC, p.id DESC
  LIMIT v_limit OFFSET v_offset;
END$$
DELIMITER ;
