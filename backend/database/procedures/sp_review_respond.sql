DROP PROCEDURE IF EXISTS sp_review_respond;
DELIMITER $$
CREATE PROCEDURE sp_review_respond(
  IN p_review_id       BIGINT UNSIGNED,
  IN p_host_id         BIGINT UNSIGNED,
  IN p_host_response   TEXT
)
BEGIN
  DECLARE v_property_host_id BIGINT UNSIGNED;

  SELECT p.host_id INTO v_property_host_id
  FROM reviews r
  INNER JOIN properties p ON r.property_id = p.id
  WHERE r.id = p_review_id AND r.status_flag = 1;

  IF v_property_host_id IS NULL OR v_property_host_id != p_host_id THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'You are not authorized to respond to this review.';
  END IF;

  UPDATE reviews
  SET host_response = p_host_response,
      host_response_date = NOW(),
      updated_by = p_host_id,
      updated_at = NOW()
  WHERE id = p_review_id;

  SELECT *
  FROM reviews
  WHERE id = p_review_id;
END$$
DELIMITER ;
