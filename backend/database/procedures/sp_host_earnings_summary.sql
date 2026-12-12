DROP PROCEDURE IF EXISTS sp_host_earnings_summary;
DELIMITER $$
CREATE PROCEDURE sp_host_earnings_summary(
  IN p_host_id BIGINT UNSIGNED,
  IN p_year    INT
)
BEGIN
  DECLARE v_year INT;
  SET v_year = IFNULL(p_year, YEAR(CURRENT_DATE()));

  WITH RECURSIVE months AS (
    SELECT 1 AS month_num
    UNION ALL
    SELECT month_num + 1 FROM months WHERE month_num < 12
  )
  SELECT
    m.month_num,
    DATE_FORMAT(STR_TO_DATE(CONCAT(v_year, '-', LPAD(m.month_num, 2, '00'), '-01'), '%Y-%m-%d'), '%b') AS month_name,
    v_year AS year,
    IFNULL(SUM(CASE WHEN b.booking_status IN ('confirmed', 'completed') THEN (b.subtotal + b.cleaning_fee) ELSE 0.00 END), 0.00) AS earnings,
    COUNT(CASE WHEN b.booking_status IN ('confirmed', 'completed') THEN b.id ELSE NULL END) AS bookings_count,
    IFNULL(SUM(CASE WHEN b.booking_status IN ('confirmed', 'completed') THEN b.num_nights ELSE 0 END), 0) AS nights_booked
  FROM months m
  LEFT JOIN bookings b ON b.host_id = p_host_id
    AND b.status_flag = 1
    AND YEAR(b.check_in_date) = v_year
    AND MONTH(b.check_in_date) = m.month_num
  GROUP BY m.month_num
  ORDER BY m.month_num ASC;
END$$
DELIMITER ;
