DROP PROCEDURE IF EXISTS sp_admin_report_top_hosts;
DELIMITER $$
CREATE PROCEDURE sp_admin_report_top_hosts(
  IN p_limit INT
)
BEGIN
  DECLARE v_limit INT;
  SET v_limit = IFNULL(p_limit, 10);

  SELECT
    u.id AS host_id,
    u.first_name,
    u.last_name,
    u.email,
    u.avatar_url,
    u.is_superhost,
    (SELECT COUNT(*) FROM properties p WHERE p.host_id = u.id AND p.status_flag = 1) AS total_listings,
    COUNT(b.id) AS total_bookings,
    IFNULL(SUM(CASE WHEN b.booking_status IN ('confirmed', 'completed') THEN (b.subtotal + b.cleaning_fee) ELSE 0.00 END), 0.00) AS total_host_payouts,
    IFNULL(SUM(CASE WHEN b.booking_status IN ('confirmed', 'completed') THEN b.total_amount ELSE 0.00 END), 0.00) AS total_gross_value
  FROM users u
  INNER JOIN properties p ON p.host_id = u.id AND p.status_flag = 1
  LEFT JOIN bookings b ON b.host_id = u.id AND b.status_flag = 1
  WHERE u.status_flag = 1
  GROUP BY u.id
  ORDER BY total_host_payouts DESC, total_bookings DESC
  LIMIT v_limit;
END$$
DELIMITER ;
