DROP PROCEDURE IF EXISTS sp_admin_review_remove;
DELIMITER $$
CREATE PROCEDURE sp_admin_review_remove(
  IN p_review_id   BIGINT UNSIGNED,
  IN p_status_flag TINYINT(1),
  IN p_updated_by  BIGINT UNSIGNED
)
BEGIN
  DECLARE v_prop_id BIGINT UNSIGNED;

  SELECT property_id INTO v_prop_id
  FROM reviews
  WHERE id = p_review_id;

  IF v_prop_id IS NOT NULL THEN
    UPDATE reviews
    SET status_flag = p_status_flag,
        updated_by = p_updated_by,
        updated_at = NOW()
    WHERE id = p_review_id;

    -- Update property avg_rating and total_reviews
    CALL sp_property_update_rating(v_prop_id);

    SELECT 1 AS success, 'Review status updated and property rating re-calculated' AS message;
  ELSE
    SELECT 0 AS success, 'Review not found' AS message;
  END IF;
END$$
DELIMITER ;
