DROP PROCEDURE IF EXISTS sp_booking_list_by_guest;
DELIMITER $$
CREATE PROCEDURE sp_booking_list_by_guest(
  IN p_guest_id BIGINT UNSIGNED,
  IN p_filter   VARCHAR(20)
)
BEGIN
  SELECT
    b.*,
    p.title AS property_title,
    p.property_type,
    p.place_type,
    p.city AS property_city,
    p.state AS property_state,
    p.country AS property_country,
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
    u_host.avatar_url AS host_avatar_url
  FROM bookings b
  INNER JOIN properties p ON b.property_id = p.id
  INNER JOIN users u_host ON b.host_id = u_host.id
  WHERE b.guest_id = p_guest_id
    AND b.status_flag = 1
    AND (
      p_filter IS NULL OR p_filter = '' OR p_filter = 'all'
      OR (p_filter = 'upcoming' AND b.check_out_date >= CURDATE() AND b.booking_status IN ('confirmed', 'pending'))
      OR (p_filter = 'past' AND b.check_out_date < CURDATE() AND b.booking_status IN ('confirmed', 'completed'))
      OR (p_filter = 'cancelled' AND b.booking_status = 'cancelled')
    )
  ORDER BY
    CASE WHEN p_filter = 'upcoming' THEN b.check_in_date END ASC,
    b.check_in_date DESC;
END$$
DELIMITER ;
