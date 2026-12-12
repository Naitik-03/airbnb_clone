DROP PROCEDURE IF EXISTS sp_admin_report_revenue;
DELIMITER $$
CREATE PROCEDURE sp_admin_report_revenue(
  IN p_year INT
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
    IFNULL(SUM(CASE WHEN b.booking_status IN ('confirmed', 'completed') THEN b.total_amount ELSE 0.00 END), 0.00) AS gross_booking_value,
    IFNULL(SUM(CASE WHEN b.booking_status IN ('confirmed', 'completed') THEN b.service_fee ELSE 0.00 END), 0.00) AS platform_revenue,
    IFNULL(SUM(CASE WHEN b.booking_status IN ('confirmed', 'completed') THEN (b.subtotal + b.cleaning_fee) ELSE 0.00 END), 0.00) AS host_payouts,
    IFNULL(SUM(CASE WHEN b.booking_status IN ('confirmed', 'completed') THEN b.taxes ELSE 0.00 END), 0.00) AS taxes
  FROM months m
  LEFT JOIN bookings b ON b.status_flag = 1
    AND YEAR(b.created_at) = v_year
    AND MONTH(b.created_at) = m.month_num
  GROUP BY m.month_num
  ORDER BY m.month_num ASC;
END$$
DELIMITER ;
