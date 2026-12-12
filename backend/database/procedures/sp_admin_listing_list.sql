DROP PROCEDURE IF EXISTS sp_admin_listing_list;
DELIMITER $$
CREATE PROCEDURE sp_admin_listing_list(
  IN p_search      VARCHAR(100),
  IN p_status_flag INT,
  IN p_is_approved INT,
  IN p_is_featured INT,
  IN p_limit       INT,
  IN p_offset      INT
)
BEGIN
  DECLARE v_search VARCHAR(100);
  DECLARE v_limit INT;
  DECLARE v_offset INT;

  SET v_search = IFNULL(TRIM(p_search), '');
  SET v_limit = IFNULL(p_limit, 20);
  SET v_offset = IFNULL(p_offset, 0);

  -- 1. Total count matching filters
  SELECT COUNT(*) AS total_count
  FROM properties p
  INNER JOIN users u ON p.host_id = u.id
  WHERE (p_status_flag IS NULL OR p.status_flag = p_status_flag)
    AND (p_is_approved IS NULL OR p.is_approved = p_is_approved)
    AND (p_is_featured IS NULL OR p.is_featured = p_is_featured)
    AND (
      v_search = ''
      OR p.title LIKE CONCAT('%', v_search, '%')
      OR p.city LIKE CONCAT('%', v_search, '%')
      OR p.state LIKE CONCAT('%', v_search, '%')
      OR u.first_name LIKE CONCAT('%', v_search, '%')
      OR u.last_name LIKE CONCAT('%', v_search, '%')
      OR u.email LIKE CONCAT('%', v_search, '%')
    );

  -- 2. Paginated listings
  SELECT
    p.id,
    p.title,
    p.property_type,
    p.place_type,
    p.city,
    p.state,
    p.country,
    p.price_per_night,
    p.is_approved,
    p.is_featured,
    p.is_active,
    p.avg_rating,
    p.total_reviews,
    p.total_bookings,
    p.status_flag,
    p.created_at,
    p.updated_at,
    -- Host details
    p.host_id,
    u.first_name AS host_first_name,
    u.last_name AS host_last_name,
    u.email AS host_email,
    -- Cover image
    (
      SELECT pi.image_url
      FROM property_images pi
      WHERE pi.property_id = p.id AND pi.status_flag = 1
      ORDER BY pi.is_cover DESC, pi.display_order ASC
      LIMIT 1
    ) AS cover_image
  FROM properties p
  INNER JOIN users u ON p.host_id = u.id
  WHERE (p_status_flag IS NULL OR p.status_flag = p_status_flag)
    AND (p_is_approved IS NULL OR p.is_approved = p_is_approved)
    AND (p_is_featured IS NULL OR p.is_featured = p_is_featured)
    AND (
      v_search = ''
      OR p.title LIKE CONCAT('%', v_search, '%')
      OR p.city LIKE CONCAT('%', v_search, '%')
      OR p.state LIKE CONCAT('%', v_search, '%')
      OR u.first_name LIKE CONCAT('%', v_search, '%')
      OR u.last_name LIKE CONCAT('%', v_search, '%')
      OR u.email LIKE CONCAT('%', v_search, '%')
    )
  ORDER BY p.id DESC
  LIMIT v_limit OFFSET v_offset;
END$$
DELIMITER ;
