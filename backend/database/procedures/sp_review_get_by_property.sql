DROP PROCEDURE IF EXISTS sp_review_get_by_property;
DELIMITER $$
CREATE PROCEDURE sp_review_get_by_property(
  IN p_property_id BIGINT UNSIGNED,
  IN p_limit       INT,
  IN p_offset      INT
)
BEGIN
  DECLARE v_limit  INT;
  DECLARE v_offset INT;

  SET v_limit  = IFNULL(p_limit, 20);
  SET v_offset = IFNULL(p_offset, 0);

  SELECT
    r.id,
    r.property_id,
    r.reviewer_id,
    r.reviewee_id,
    r.booking_id,
    r.review_type,
    r.overall_rating,
    r.cleanliness_rating,
    r.accuracy_rating,
    r.communication_rating,
    r.location_rating,
    r.check_in_rating,
    r.value_rating,
    r.review_text,
    r.host_response,
    r.host_response_date,
    r.created_at,
    u.first_name AS reviewer_first_name,
    u.last_name AS reviewer_last_name,
    u.avatar_url AS reviewer_avatar_url
  FROM reviews r
  INNER JOIN users u ON r.reviewer_id = u.id AND u.status_flag = 1
  WHERE r.property_id = p_property_id
    AND r.status_flag = 1
    AND r.is_published = 1
  ORDER BY r.created_at DESC
  LIMIT v_limit OFFSET v_offset;
END$$
DELIMITER ;
