DROP PROCEDURE IF EXISTS sp_property_update_rating;
DELIMITER $$
CREATE PROCEDURE sp_property_update_rating(
  IN p_property_id BIGINT UNSIGNED
)
BEGIN
  DECLARE v_avg DECIMAL(3,2);
  DECLARE v_count INT;

  SELECT
    IFNULL(ROUND(AVG(overall_rating), 2), 0.00),
    COUNT(*)
  INTO
    v_avg,
    v_count
  FROM reviews
  WHERE property_id = p_property_id
    AND is_published = 1
    AND status_flag = 1;

  UPDATE properties
  SET avg_rating = v_avg,
      total_reviews = v_count,
      updated_at = NOW()
  WHERE id = p_property_id;
END$$
DELIMITER ;
