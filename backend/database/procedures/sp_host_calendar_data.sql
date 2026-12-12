DROP PROCEDURE IF EXISTS sp_host_calendar_data;
DELIMITER $$
CREATE PROCEDURE sp_host_calendar_data(
  IN p_property_id BIGINT UNSIGNED,
  IN p_host_id     BIGINT UNSIGNED,
  IN p_start_date  DATE,
  IN p_end_date    DATE
)
BEGIN
  -- 1. Property Basic Details
  SELECT
    p.id,
    p.title,
    p.price_per_night,
    p.min_nights,
    p.max_nights,
    p.currency,
    p.is_active
  FROM properties p
  WHERE p.id = p_property_id
    AND p.host_id = p_host_id
    AND p.status_flag = 1
  LIMIT 1;

  -- 2. Custom Date Overrides (Price & Blocked Dates)
  SELECT
    DATE_FORMAT(pa.date, '%Y-%m-%d') AS date,
    pa.is_available,
    pa.custom_price
  FROM property_availability pa
  INNER JOIN properties p ON pa.property_id = p.id AND p.status_flag = 1
  WHERE pa.property_id = p_property_id
    AND p.host_id = p_host_id
    AND pa.status_flag = 1
    AND pa.date BETWEEN p_start_date AND p_end_date
  ORDER BY pa.date ASC;

  -- 3. Bookings in this date range
  SELECT
    b.id,
    b.booking_code,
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
    b.payment_status
  FROM bookings b
  INNER JOIN properties p ON b.property_id = p.id AND p.status_flag = 1
  INNER JOIN users u ON b.guest_id = u.id
  WHERE b.property_id = p_property_id
    AND b.host_id = p_host_id
    AND b.status_flag = 1
    AND b.booking_status IN ('confirmed', 'completed', 'pending')
    AND b.check_in_date <= p_end_date
    AND b.check_out_date >= p_start_date
  ORDER BY b.check_in_date ASC;
END$$
DELIMITER ;
