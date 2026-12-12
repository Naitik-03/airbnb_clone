DROP PROCEDURE IF EXISTS sp_booking_get_by_id;
DELIMITER $$
CREATE PROCEDURE sp_booking_get_by_id(
  IN p_booking_id BIGINT UNSIGNED
)
BEGIN
  SELECT
    b.*,
    p.title AS property_title,
    p.address_line1 AS property_address,
    p.city AS property_city,
    p.state AS property_state,
    p.country AS property_country,
    p.latitude AS property_latitude,
    p.longitude AS property_longitude,
    p.cancellation_policy,
    p.check_in_time,
    p.check_out_time,
    (
      SELECT pi.image_url
      FROM property_images pi
      WHERE pi.property_id = p.id AND pi.status_flag = 1
      ORDER BY pi.is_cover DESC, pi.display_order ASC, pi.id ASC
      LIMIT 1
    ) AS property_cover_image,
    u_host.first_name AS host_first_name,
    u_host.last_name AS host_last_name,
    u_host.email AS host_email,
    u_host.phone AS host_phone,
    u_host.avatar_url AS host_avatar_url,
    u_host.is_superhost AS host_is_superhost,
    u_guest.first_name AS guest_first_name,
    u_guest.last_name AS guest_last_name,
    u_guest.email AS guest_email,
    u_guest.phone AS guest_phone,
    u_guest.avatar_url AS guest_avatar_url
  FROM bookings b
  INNER JOIN properties p ON b.property_id = p.id
  INNER JOIN users u_host ON b.host_id = u_host.id
  INNER JOIN users u_guest ON b.guest_id = u_guest.id
  WHERE b.id = p_booking_id
    AND b.status_flag = 1
  LIMIT 1;
END$$
DELIMITER ;
