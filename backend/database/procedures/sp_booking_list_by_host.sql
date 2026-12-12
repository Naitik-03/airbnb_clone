DROP PROCEDURE IF EXISTS sp_booking_list_by_host;
DELIMITER $$
CREATE PROCEDURE sp_booking_list_by_host(
  IN p_host_id BIGINT UNSIGNED,
  IN p_filter  VARCHAR(20)
)
BEGIN
  SELECT
    b.*,
    p.title AS property_title,
    p.city AS property_city,
    p.state AS property_state,
    (
      SELECT pi.image_url
      FROM property_images pi
      WHERE pi.property_id = p.id AND pi.status_flag = 1
      ORDER BY pi.is_cover DESC, pi.display_order ASC, pi.id ASC
      LIMIT 1
    ) AS property_cover_image,
    u_guest.first_name AS guest_first_name,
    u_guest.last_name AS guest_last_name,
    u_guest.email AS guest_email,
    u_guest.phone AS guest_phone,
    u_guest.avatar_url AS guest_avatar_url
  FROM bookings b
  INNER JOIN properties p ON b.property_id = p.id
  INNER JOIN users u_guest ON b.guest_id = u_guest.id
  WHERE b.host_id = p_host_id
    AND b.status_flag = 1
    AND (
      p_filter IS NULL OR p_filter = '' OR p_filter = 'all'
      OR (p_filter = 'upcoming' AND b.check_out_date >= CURDATE() AND b.booking_status IN ('confirmed', 'pending'))
      OR (p_filter = 'past' AND b.check_out_date < CURDATE() AND b.booking_status IN ('confirmed', 'completed'))
      OR (p_filter = 'cancelled' AND b.booking_status = 'cancelled')
    )
  ORDER BY b.check_in_date DESC;
END$$
DELIMITER ;
