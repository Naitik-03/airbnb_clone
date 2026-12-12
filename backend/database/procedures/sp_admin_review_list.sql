DROP PROCEDURE IF EXISTS sp_admin_review_list;
DELIMITER $$
CREATE PROCEDURE sp_admin_review_list(
  IN p_search      VARCHAR(100),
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

  -- 1. Total count
  SELECT COUNT(*) AS total_count
  FROM reviews r
  INNER JOIN properties p ON r.property_id = p.id
  INNER JOIN users u ON r.reviewer_id = u.id
  WHERE (p_status_flag IS NULL OR r.status_flag = p_status_flag)
    AND (
      v_search = ''
      OR r.review_text LIKE CONCAT('%', v_search, '%')
      OR p.title LIKE CONCAT('%', v_search, '%')
      OR u.first_name LIKE CONCAT('%', v_search, '%')
      OR u.last_name LIKE CONCAT('%', v_search, '%')
    );

  -- 2. Paginated rows
  SELECT
    r.id,
    r.property_id,
    p.title AS property_title,
    r.reviewer_id,
    u.first_name AS reviewer_first_name,
    u.last_name AS reviewer_last_name,
    u.avatar_url AS reviewer_avatar_url,
    r.overall_rating,
    r.cleanliness_rating,
    r.accuracy_rating,
    r.communication_rating,
    r.location_rating,
    r.check_in_rating,
    r.value_rating,
    r.review_text,
    r.host_response,
    r.status_flag,
    r.created_at
  FROM reviews r
  INNER JOIN properties p ON r.property_id = p.id
  INNER JOIN users u ON r.reviewer_id = u.id
  WHERE (p_status_flag IS NULL OR r.status_flag = p_status_flag)
    AND (
      v_search = ''
      OR r.review_text LIKE CONCAT('%', v_search, '%')
      OR p.title LIKE CONCAT('%', v_search, '%')
      OR u.first_name LIKE CONCAT('%', v_search, '%')
      OR u.last_name LIKE CONCAT('%', v_search, '%')
    )
  ORDER BY r.id DESC
  LIMIT v_limit OFFSET v_offset;
END$$
DELIMITER ;
