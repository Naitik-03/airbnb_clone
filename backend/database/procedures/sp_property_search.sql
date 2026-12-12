DROP PROCEDURE IF EXISTS sp_property_search;
DELIMITER $$
CREATE PROCEDURE sp_property_search(
  IN p_location      VARCHAR(100),
  IN p_check_in      DATE,
  IN p_check_out     DATE,
  IN p_guests        INT,
  IN p_min_price     DECIMAL(10,2),
  IN p_max_price     DECIMAL(10,2),
  IN p_property_type VARCHAR(50),
  IN p_place_type    VARCHAR(50),
  IN p_bedrooms      INT,
  IN p_beds          INT,
  IN p_bathrooms     INT,
  IN p_amenity_ids   VARCHAR(255),
  IN p_category_id   BIGINT UNSIGNED,
  IN p_sort_by       VARCHAR(30),
  IN p_limit         INT,
  IN p_offset        INT
)
BEGIN
  DECLARE v_limit  INT;
  DECLARE v_offset INT;

  SET v_limit  = IFNULL(p_limit, 20);
  SET v_offset = IFNULL(p_offset, 0);

  SELECT
    p.id,
    p.host_id,
    p.title,
    p.description,
    p.property_type,
    p.place_type,
    p.address_line1,
    p.city,
    p.state,
    p.country,
    p.latitude,
    p.longitude,
    p.price_per_night,
    p.cleaning_fee,
    p.service_fee_percent,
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
    u.first_name AS host_first_name,
    u.avatar_url AS host_avatar_url,
    u.is_superhost AS host_is_superhost,
    (
      SELECT GROUP_CONCAT(pi.image_url ORDER BY pi.is_cover DESC, pi.display_order ASC, pi.id ASC SEPARATOR '|||')
      FROM property_images pi
      WHERE pi.property_id = p.id
        AND pi.status_flag = 1
    ) AS image_urls
  FROM properties p
  INNER JOIN users u ON p.host_id = u.id AND u.status_flag = 1
  WHERE p.status_flag = 1
    AND p.is_approved = 1
    AND (
      p_location IS NULL OR TRIM(p_location) = ''
      OR p.city LIKE CONCAT('%', TRIM(p_location), '%')
      OR p.state LIKE CONCAT('%', TRIM(p_location), '%')
      OR p.country LIKE CONCAT('%', TRIM(p_location), '%')
      OR p.title LIKE CONCAT('%', TRIM(p_location), '%')
      OR p.address_line1 LIKE CONCAT('%', TRIM(p_location), '%')
    )
    AND (p_guests IS NULL OR p.max_guests >= p_guests)
    AND (p_min_price IS NULL OR p.price_per_night >= p_min_price)
    AND (p_max_price IS NULL OR p.price_per_night <= p_max_price)
    AND (p_property_type IS NULL OR p_property_type = '' OR p.property_type = p_property_type)
    AND (p_place_type IS NULL OR p_place_type = '' OR p.place_type = p_place_type)
    AND (p_bedrooms IS NULL OR p.bedrooms >= p_bedrooms)
    AND (p_beds IS NULL OR p.beds >= p_beds)
    AND (p_bathrooms IS NULL OR p.bathrooms >= p_bathrooms)
    AND (
      p_category_id IS NULL OR p_category_id = 0
      OR EXISTS (
        SELECT 1 FROM property_categories pc
        WHERE pc.property_id = p.id AND pc.category_id = p_category_id AND pc.status_flag = 1
      )
    )
    AND (
      p_check_in IS NULL OR p_check_out IS NULL
      OR NOT EXISTS (
        SELECT 1 FROM property_availability pa
        WHERE pa.property_id = p.id
          AND pa.date >= p_check_in
          AND pa.date < p_check_out
          AND pa.is_available = 0
          AND pa.status_flag = 1
      )
    )
    AND (
      p_amenity_ids IS NULL OR TRIM(p_amenity_ids) = ''
      OR (
        SELECT COUNT(DISTINCT pa.amenity_id)
        FROM property_amenities pa
        WHERE pa.property_id = p.id
          AND pa.status_flag = 1
          AND FIND_IN_SET(pa.amenity_id, p_amenity_ids) > 0
      ) = (LENGTH(p_amenity_ids) - LENGTH(REPLACE(p_amenity_ids, ',', '')) + 1)
    )
  ORDER BY
    CASE WHEN p_sort_by = 'price_asc'  THEN p.price_per_night END ASC,
    CASE WHEN p_sort_by = 'price_desc' THEN p.price_per_night END DESC,
    CASE WHEN p_sort_by = 'rating'     THEN p.avg_rating END DESC,
    CASE WHEN p_sort_by = 'newest'     THEN p.created_at END DESC,
    p.is_featured DESC,
    p.avg_rating DESC,
    p.id DESC
  LIMIT v_limit OFFSET v_offset;
END$$
DELIMITER ;
