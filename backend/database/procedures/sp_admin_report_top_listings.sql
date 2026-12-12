DROP PROCEDURE IF EXISTS sp_admin_report_top_listings;
DELIMITER $$
CREATE PROCEDURE sp_admin_report_top_listings(
  IN p_limit INT
)
BEGIN
  DECLARE v_limit INT;
  SET v_limit = IFNULL(p_limit, 10);

  SELECT
    p.id,
    p.title,
    p.city,
    p.state,
    p.price_per_night,
    p.avg_rating,
    p.total_reviews,
    u.first_name AS host_first_name,
    u.last_name AS host_last_name,
    COUNT(b.id) AS completed_bookings,
    IFNULL(SUM(CASE WHEN b.booking_status IN ('confirmed', 'completed') THEN b.total_amount ELSE 0.00 END), 0.00) AS gross_revenue,
    IFNULL(SUM(CASE WHEN b.booking_status IN ('confirmed', 'completed') THEN b.service_fee ELSE 0.00 END), 0.00) AS commission_earned
  FROM properties p
  INNER JOIN users u ON p.host_id = u.id
  LEFT JOIN bookings b ON b.property_id = p.id AND b.status_flag = 1
  WHERE p.status_flag = 1
  GROUP BY p.id
  ORDER BY gross_revenue DESC, completed_bookings DESC
  LIMIT v_limit;
END$$
DELIMITER ;
