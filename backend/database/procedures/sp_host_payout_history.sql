DROP PROCEDURE IF EXISTS sp_host_payout_history;
DELIMITER $$
CREATE PROCEDURE sp_host_payout_history(
  IN p_host_id BIGINT UNSIGNED,
  IN p_limit   INT,
  IN p_offset  INT
)
BEGIN
  DECLARE v_limit INT;
  DECLARE v_offset INT;

  SET v_limit = IFNULL(p_limit, 50);
  SET v_offset = IFNULL(p_offset, 0);

  -- 1. Payout summary totals
  SELECT
    IFNULL(SUM(CASE WHEN b.booking_status = 'completed' OR (b.booking_status = 'confirmed' AND b.check_out_date <= CURRENT_DATE()) THEN (b.subtotal + b.cleaning_fee) ELSE 0.00 END), 0.00) AS total_paid_out,
    IFNULL(SUM(CASE WHEN b.booking_status = 'confirmed' AND b.check_out_date > CURRENT_DATE() THEN (b.subtotal + b.cleaning_fee) ELSE 0.00 END), 0.00) AS upcoming_payout,
    COUNT(CASE WHEN b.booking_status IN ('confirmed', 'completed') THEN b.id ELSE NULL END) AS total_payout_bookings
  FROM bookings b
  WHERE b.host_id = p_host_id
    AND b.status_flag = 1;

  -- 2. Payout line items
  SELECT
    b.id AS booking_id,
    b.booking_code,
    b.property_id,
    p.title AS property_title,
    u.first_name AS guest_first_name,
    u.last_name AS guest_last_name,
    DATE_FORMAT(b.check_in_date, '%Y-%m-%d') AS check_in_date,
    DATE_FORMAT(b.check_out_date, '%Y-%m-%d') AS check_out_date,
    b.num_nights AS total_nights,
    b.total_amount,
    b.service_fee,
    b.cleaning_fee,
    (b.subtotal + b.cleaning_fee) AS host_payout,
    b.booking_status,
    b.payment_status,
    b.payment_method,
    b.payment_id AS transaction_id,
    CASE
      WHEN b.booking_status = 'cancelled' THEN 'cancelled'
      WHEN b.booking_status = 'completed' OR b.check_out_date <= CURRENT_DATE() THEN 'completed'
      ELSE 'scheduled'
    END AS payout_status,
    b.created_at
  FROM bookings b
  INNER JOIN properties p ON b.property_id = p.id AND p.status_flag = 1
  INNER JOIN users u ON b.guest_id = u.id
  WHERE b.host_id = p_host_id
    AND b.status_flag = 1
  ORDER BY b.created_at DESC
  LIMIT v_limit OFFSET v_offset;
END$$
DELIMITER ;
