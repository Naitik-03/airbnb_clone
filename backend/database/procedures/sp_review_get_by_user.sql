DROP PROCEDURE IF EXISTS sp_review_get_by_user;
DELIMITER $$
CREATE PROCEDURE sp_review_get_by_user(
  IN p_user_id BIGINT UNSIGNED,
  IN p_role    VARCHAR(20)
)
BEGIN
  SELECT
    r.*,
    p.title AS property_title,
    p.city AS property_city,
    u.first_name AS reviewer_first_name,
    u.last_name AS reviewer_last_name,
    u.avatar_url AS reviewer_avatar_url
  FROM reviews r
  INNER JOIN properties p ON r.property_id = p.id
  INNER JOIN users u ON r.reviewer_id = u.id
  WHERE r.status_flag = 1
    AND (
      (p_role = 'written' AND r.reviewer_id = p_user_id)
      OR (p_role = 'received' AND (r.reviewee_id = p_user_id OR p.host_id = p_user_id))
      OR (p_role IS NULL OR p_role = '' OR p_role = 'all' AND (r.reviewer_id = p_user_id OR r.reviewee_id = p_user_id OR p.host_id = p_user_id))
    )
  ORDER BY r.created_at DESC;
END$$
DELIMITER ;
