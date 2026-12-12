DROP PROCEDURE IF EXISTS sp_review_publish_pair;
DELIMITER $$
CREATE PROCEDURE sp_review_publish_pair(
  IN p_booking_id BIGINT UNSIGNED
)
BEGIN
  UPDATE reviews
  SET is_published = 1,
      updated_at = NOW()
  WHERE booking_id = p_booking_id
    AND status_flag = 1;

  SELECT *
  FROM reviews
  WHERE booking_id = p_booking_id;
END$$
DELIMITER ;
