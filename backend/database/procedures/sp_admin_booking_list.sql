DROP PROCEDURE IF EXISTS sp_admin_booking_list;
DELIMITER $$
CREATE PROCEDURE sp_admin_booking_list(
  IN p_search         VARCHAR(100),
  IN p_booking_status VARCHAR(20),
  IN p_payment_status VARCHAR(20),
  IN p_limit          INT,
  IN p_offset         INT
)
BEGIN
  DECLARE v_search VARCHAR(100);
  DECLARE v_limit INT;
  DECLARE v_offset INT;

  SET v_search = IFNULL(TRIM(p_search), '');
  SET v_limit = IFNULL(p_limit, 20);
  SET v_offset = IFNULL(p_offset, 0);

  -- 1. Total count
  SELECT COUNT(*) AS total_count
  FROM bookings b
  INNER JOIN properties p ON b.property_id = p.id
  INNER JOIN users u_guest ON b.guest_id = u_guest.id
  INNER JOIN users u_host ON b.host_id = u_host.id
  WHERE b.status_flag = 1
    AND (p_booking_status IS NULL OR p_booking_status = '' OR b.booking_status = p_booking_status)
    AND (p_payment_status IS NULL OR p_payment_status = '' OR b.payment_status = p_payment_status)
    AND (
      v_search = ''
      OR b.booking_code LIKE CONCAT('%', v_search, '%')
      OR p.title LIKE CONCAT('%', v_search, '%')
      OR u_guest.first_name LIKE CONCAT('%', v_search, '%')
      OR u_guest.last_name LIKE CONCAT('%', v_search, '%')
      OR u_guest.email LIKE CONCAT('%', v_search, '%')
      OR u_host.first_name LIKE CONCAT('%', v_search, '%')
      OR u_host.last_name LIKE CONCAT('%', v_search, '%')
    );

  -- 2. Paginated rows
  SELECT
    b.id,
    b.booking_code,
    b.property_id,
    p.title AS property_title,
    p.city AS property_city,
    -- Guest info
    b.guest_id,
    u_guest.first_name AS guest_first_name,
    u_guest.last_name AS guest_last_name,
    u_guest.email AS guest_email,
    -- Host info
    b.host_id,
    u_host.first_name AS host_first_name,
    u_host.last_name AS host_last_name,
    u_host.email AS host_email,
    -- Booking details
    DATE_FORMAT(b.check_in_date, '%Y-%m-%d') AS check_in_date,
    DATE_FORMAT(b.check_out_date, '%Y-%m-%d') AS check_out_date,
    b.num_nights AS total_nights,
    b.num_guests AS guests_count,
    b.total_amount,
    b.service_fee,
    b.cleaning_fee,
    (b.subtotal + b.cleaning_fee) AS host_payout,
    b.booking_status,
    b.payment_status,
    b.payment_method,
    b.cancellation_reason,
    b.created_at
  FROM bookings b
  INNER JOIN properties p ON b.property_id = p.id
  INNER JOIN users u_guest ON b.guest_id = u_guest.id
  INNER JOIN users u_host ON b.host_id = u_host.id
  WHERE b.status_flag = 1
    AND (p_booking_status IS NULL OR p_booking_status = '' OR b.booking_status = p_booking_status)
    AND (p_payment_status IS NULL OR p_payment_status = '' OR b.payment_status = p_payment_status)
    AND (
      v_search = ''
      OR b.booking_code LIKE CONCAT('%', v_search, '%')
      OR p.title LIKE CONCAT('%', v_search, '%')
      OR u_guest.first_name LIKE CONCAT('%', v_search, '%')
      OR u_guest.last_name LIKE CONCAT('%', v_search, '%')
      OR u_guest.email LIKE CONCAT('%', v_search, '%')
      OR u_host.first_name LIKE CONCAT('%', v_search, '%')
      OR u_host.last_name LIKE CONCAT('%', v_search, '%')
    )
  ORDER BY b.id DESC
  LIMIT v_limit OFFSET v_offset;
END$$
DELIMITER ;
