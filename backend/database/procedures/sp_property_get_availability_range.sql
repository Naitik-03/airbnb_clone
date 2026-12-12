DROP PROCEDURE IF EXISTS sp_property_get_availability_range;
DELIMITER $$
CREATE PROCEDURE sp_property_get_availability_range(
  IN p_property_id BIGINT UNSIGNED,
  IN p_start_date  DATE,
  IN p_end_date    DATE
)
BEGIN
  SELECT
    id,
    property_id,
    date,
    is_available,
    custom_price
  FROM property_availability
  WHERE property_id = p_property_id
    AND status_flag = 1
    AND date >= IFNULL(p_start_date, CURDATE())
    AND date <= IFNULL(p_end_date, DATE_ADD(CURDATE(), INTERVAL 12 MONTH))
  ORDER BY date ASC;
END$$
DELIMITER ;
