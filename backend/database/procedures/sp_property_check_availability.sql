DROP PROCEDURE IF EXISTS sp_property_check_availability;
DELIMITER $$
CREATE PROCEDURE sp_property_check_availability(
  IN p_property_id BIGINT UNSIGNED,
  IN p_check_in    DATE,
  IN p_check_out   DATE
)
BEGIN
  DECLARE v_blocked_count INT;

  SELECT COUNT(*) INTO v_blocked_count
  FROM property_availability
  WHERE property_id = p_property_id
    AND date >= p_check_in
    AND date < p_check_out
    AND is_available = 0
    AND status_flag = 1;

  SELECT
    p_property_id AS property_id,
    p_check_in AS check_in,
    p_check_out AS check_out,
    CASE WHEN v_blocked_count = 0 THEN 1 ELSE 0 END AS is_available,
    v_blocked_count AS blocked_nights_count;
END$$
DELIMITER ;
