DROP PROCEDURE IF EXISTS sp_host_dashboard_stats;
DELIMITER $$
CREATE PROCEDURE sp_host_dashboard_stats(
  IN p_host_id BIGINT UNSIGNED
)
BEGIN
  -- 1. Aggregated Host Performance Metrics
  SELECT
    -- Total completed/confirmed earnings (subtotal + cleaning_fee)
    IFNULL(SUM(CASE WHEN b.booking_status IN ('confirmed', 'completed') THEN (b.subtotal + b.cleaning_fee) ELSE 0 END), 0.00) AS total_earnings,
    -- Pending payout from current & upcoming confirmed bookings
    IFNULL(SUM(CASE WHEN b.booking_status = 'confirmed' AND b.check_out_date >= CURRENT_DATE() THEN (b.subtotal + b.cleaning_fee) ELSE 0 END), 0.00) AS pending_payout,
    -- Total bookings
    COUNT(b.id) AS total_bookings,
    -- Active/Upcoming confirmed reservations
    IFNULL(SUM(CASE WHEN b.booking_status = 'confirmed' AND b.check_out_date >= CURRENT_DATE() THEN 1 ELSE 0 END), 0) AS active_reservations,
    -- Pending reservation requests requiring host action
    IFNULL(SUM(CASE WHEN b.booking_status = 'pending' THEN 1 ELSE 0 END), 0) AS pending_reservations,
    -- Listing counts
    (
      SELECT COUNT(*)
      FROM properties p
      WHERE p.host_id = p_host_id AND p.status_flag = 1
    ) AS total_listings,
    (
      SELECT COUNT(*)
      FROM properties p
      WHERE p.host_id = p_host_id AND p.status_flag = 1 AND p.is_active = 1
    ) AS active_listings,
    -- Average rating across all host properties with reviews
    (
      SELECT IFNULL(ROUND(AVG(p.avg_rating), 2), 5.00)
      FROM properties p
      WHERE p.host_id = p_host_id AND p.status_flag = 1 AND p.total_reviews > 0
    ) AS avg_rating,
    -- Total review count
    (
      SELECT IFNULL(SUM(p.total_reviews), 0)
      FROM properties p
      WHERE p.host_id = p_host_id AND p.status_flag = 1
    ) AS total_reviews,
    -- Views estimate based on engagement
    (
      SELECT IFNULL(SUM(p.total_bookings * 24 + p.total_reviews * 12 + 15), 0)
      FROM properties p
      WHERE p.host_id = p_host_id AND p.status_flag = 1
    ) AS total_views
  FROM properties p_main
  LEFT JOIN bookings b ON p_main.id = b.property_id AND b.status_flag = 1
  WHERE p_main.host_id = p_host_id
    AND p_main.status_flag = 1;

  -- 2. Immediate Up-next / Today's Action Items (Next 5 upcoming reservations)
  SELECT
    b.id,
    b.booking_code,
    b.property_id,
    p.title AS property_title,
    (
      SELECT pi.image_url
      FROM property_images pi
      WHERE pi.property_id = p.id AND pi.status_flag = 1
      ORDER BY pi.is_cover DESC, pi.display_order ASC
      LIMIT 1
    ) AS property_cover_image,
    b.guest_id,
    u.first_name AS guest_first_name,
    u.last_name AS guest_last_name,
    u.avatar_url AS guest_avatar_url,
    DATE_FORMAT(b.check_in_date, '%Y-%m-%d') AS check_in_date,
    DATE_FORMAT(b.check_out_date, '%Y-%m-%d') AS check_out_date,
    b.num_nights AS total_nights,
    b.num_guests AS guests_count,
    b.total_amount,
    (b.subtotal + b.cleaning_fee) AS host_payout,
    b.booking_status,
    b.payment_status,
    CASE
      WHEN b.check_in_date = CURRENT_DATE() THEN 'check_in_today'
      WHEN b.check_out_date = CURRENT_DATE() THEN 'check_out_today'
      WHEN b.check_in_date > CURRENT_DATE() THEN 'upcoming'
      ELSE 'in_progress'
    END AS timeline_status
  FROM bookings b
  INNER JOIN properties p ON b.property_id = p.id AND p.status_flag = 1
  INNER JOIN users u ON b.guest_id = u.id
  WHERE b.host_id = p_host_id
    AND b.status_flag = 1
    AND b.booking_status IN ('confirmed', 'pending')
    AND b.check_out_date >= CURRENT_DATE()
  ORDER BY b.check_in_date ASC
  LIMIT 5;
END$$
DELIMITER ;
