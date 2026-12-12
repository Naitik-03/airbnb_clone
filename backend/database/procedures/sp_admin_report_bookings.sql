DROP PROCEDURE IF EXISTS sp_admin_report_bookings;
DELIMITER $$
CREATE PROCEDURE sp_admin_report_bookings(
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
    COUNT(CASE WHEN b.booking_status = 'confirmed' THEN b.id END) AS confirmed_count,
    COUNT(CASE WHEN b.booking_status = 'completed' THEN b.id END) AS completed_count,
    COUNT(CASE WHEN b.booking_status = 'cancelled' THEN b.id END) AS cancelled_count,
    COUNT(b.id) AS total_count
  FROM months m
  LEFT JOIN bookings b ON b.status_flag = 1
    AND YEAR(b.created_at) = v_year
    AND MONTH(b.created_at) = m.month_num
  GROUP BY m.month_num
  ORDER BY m.month_num ASC;
END$$
DELIMITER ;
