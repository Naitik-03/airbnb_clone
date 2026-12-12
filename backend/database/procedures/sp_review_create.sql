DROP PROCEDURE IF EXISTS sp_review_create;
DELIMITER $$
CREATE PROCEDURE sp_review_create(
  IN p_booking_id           BIGINT UNSIGNED,
  IN p_property_id          BIGINT UNSIGNED,
  IN p_reviewer_id          BIGINT UNSIGNED,
  IN p_reviewee_id          BIGINT UNSIGNED,
  IN p_review_type          VARCHAR(30),
  IN p_overall_rating       DECIMAL(3,2),
  IN p_cleanliness_rating   TINYINT,
  IN p_accuracy_rating      TINYINT,
  IN p_communication_rating TINYINT,
  IN p_location_rating      TINYINT,
  IN p_check_in_rating      TINYINT,
  IN p_value_rating         TINYINT,
  IN p_review_text          TEXT,
  IN p_private_feedback     TEXT,
  IN p_created_by           BIGINT UNSIGNED
)
BEGIN
  DECLARE v_review_id BIGINT UNSIGNED;

  INSERT INTO reviews (
    booking_id,
    property_id,
    reviewer_id,
    reviewee_id,
    review_type,
    overall_rating,
    cleanliness_rating,
    accuracy_rating,
    communication_rating,
    location_rating,
    check_in_rating,
    value_rating,
    review_text,
    private_feedback,
    is_published,
    status_flag,
    created_by,
    updated_by,
    created_at,
    updated_at
  ) VALUES (
    p_booking_id,
    p_property_id,
    p_reviewer_id,
    p_reviewee_id,
    IFNULL(p_review_type, 'guest_to_property'),
    p_overall_rating,
    p_cleanliness_rating,
    p_accuracy_rating,
    p_communication_rating,
    p_location_rating,
    p_check_in_rating,
    p_value_rating,
    p_review_text,
    p_private_feedback,
    1, -- Published
    1,
    p_created_by,
    p_created_by,
    NOW(),
    NOW()
  );

  SET v_review_id = LAST_INSERT_ID();

  -- Recalculate property ratings
  CALL sp_property_update_rating(p_property_id);

  SELECT
    r.*,
    u.first_name AS reviewer_first_name,
    u.last_name AS reviewer_last_name,
    u.avatar_url AS reviewer_avatar_url
  FROM reviews r
  INNER JOIN users u ON r.reviewer_id = u.id
  WHERE r.id = v_review_id;
END$$
DELIMITER ;
