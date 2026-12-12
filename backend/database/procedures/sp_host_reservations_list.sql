DROP PROCEDURE IF EXISTS sp_host_reservations_list;
DELIMITER $$
CREATE PROCEDURE sp_host_reservations_list(
  IN p_host_id BIGINT UNSIGNED,
  IN p_status  VARCHAR(20)
)
BEGIN
  DECLARE v_status VARCHAR(20);
  SET v_status = LOWER(TRIM(IFNULL(p_status, 'all')));

  SELECT
    b.id,
    b.booking_code,
    b.property_id,
    b.guest_id,
    b.host_id,
    DATE_FORMAT(b.check_in_date, '%Y-%m-%d') AS check_in_date,
    DATE_FORMAT(b.check_out_date, '%Y-%m-%d') AS check_out_date,
    b.num_nights AS total_nights,
    b.num_guests AS guests_count,
    b.subtotal AS base_price,
    b.cleaning_fee,
    b.service_fee,
    b.taxes,
    b.total_amount,
    (b.subtotal + b.cleaning_fee) AS host_payout,
    b.booking_status,
    b.payment_status,
    b.payment_method,
    b.guest_message AS special_requests,
    b.cancellation_reason,
    b.cancelled_at,
    b.created_at,
    b.updated_at,
    -- Property info
    p.title AS property_title,
    p.city AS property_city,
    p.state AS property_state,
    p.price_per_night AS property_default_price,
    (
      SELECT pi.image_url
      FROM property_images pi
      WHERE pi.property_id = p.id AND pi.status_flag = 1
      ORDER BY pi.is_cover DESC, pi.display_order ASC
      LIMIT 1
    ) AS property_cover_image,
    -- Guest info
    u.first_name AS guest_first_name,
    u.last_name AS guest_last_name,
    u.email AS guest_email,
    u.phone AS guest_phone,
    u.avatar_url AS guest_avatar_url,
    -- Status categorization
    CASE
      WHEN b.booking_status = 'cancelled' THEN 'cancelled'
      WHEN b.booking_status = 'pending' THEN 'pending'
      WHEN b.check_in_date <= CURRENT_DATE() AND b.check_out_date >= CURRENT_DATE() AND b.booking_status = 'confirmed' THEN 'current'
      WHEN b.check_in_date > CURRENT_DATE() AND b.booking_status = 'confirmed' THEN 'upcoming'
      WHEN b.check_out_date < CURRENT_DATE() OR b.booking_status = 'completed' THEN 'past'
      ELSE 'other'
    END AS computed_category
  FROM bookings b
  INNER JOIN properties p ON b.property_id = p.id AND p.status_flag = 1
  INNER JOIN users u ON b.guest_id = u.id
  WHERE b.host_id = p_host_id
    AND b.status_flag = 1
    AND (
      v_status = 'all'
      OR (v_status = 'upcoming' AND b.check_in_date > CURRENT_DATE() AND b.booking_status IN ('confirmed', 'pending'))
      OR (v_status = 'current' AND b.check_in_date <= CURRENT_DATE() AND b.check_out_date >= CURRENT_DATE() AND b.booking_status = 'confirmed')
      OR (v_status IN ('past', 'completed') AND (b.check_out_date < CURRENT_DATE() OR b.booking_status = 'completed') AND b.booking_status != 'cancelled')
      OR (v_status = 'cancelled' AND b.booking_status = 'cancelled')
      OR (v_status = 'pending' AND b.booking_status = 'pending')
    )
  ORDER BY b.check_in_date DESC;
END$$
DELIMITER ;
