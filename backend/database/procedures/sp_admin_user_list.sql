DROP PROCEDURE IF EXISTS sp_admin_user_list;
DELIMITER $$
CREATE PROCEDURE sp_admin_user_list(
  IN p_search      VARCHAR(100),
  IN p_role        VARCHAR(20),
  IN p_status_flag INT,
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
  FROM users u
  WHERE (p_status_flag IS NULL OR u.status_flag = p_status_flag)
    AND (p_role IS NULL OR p_role = '' OR u.role = p_role)
    AND (
      v_search = ''
      OR u.first_name LIKE CONCAT('%', v_search, '%')
      OR u.last_name LIKE CONCAT('%', v_search, '%')
      OR u.email LIKE CONCAT('%', v_search, '%')
      OR u.phone LIKE CONCAT('%', v_search, '%')
    );

  -- 2. Paginated user records
  SELECT
    u.id,
    u.first_name,
    u.last_name,
    u.email,
    u.phone,
    u.avatar_url,
    u.city,
    u.state,
    u.country,
    u.is_host,
    u.is_superhost,
    u.is_verified,
    u.role,
    u.status_flag,
    u.created_at,
    u.updated_at,
    (SELECT COUNT(*) FROM properties p WHERE p.host_id = u.id AND p.status_flag = 1) AS listings_count,
    (SELECT COUNT(*) FROM bookings b WHERE b.guest_id = u.id AND b.status_flag = 1) AS trips_count
  FROM users u
  WHERE (p_status_flag IS NULL OR u.status_flag = p_status_flag)
    AND (p_role IS NULL OR p_role = '' OR u.role = p_role)
    AND (
      v_search = ''
      OR u.first_name LIKE CONCAT('%', v_search, '%')
      OR u.last_name LIKE CONCAT('%', v_search, '%')
      OR u.email LIKE CONCAT('%', v_search, '%')
      OR u.phone LIKE CONCAT('%', v_search, '%')
    )
  ORDER BY u.id DESC
  LIMIT v_limit OFFSET v_offset;
END$$
DELIMITER ;
