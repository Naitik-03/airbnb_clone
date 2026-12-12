DROP PROCEDURE IF EXISTS sp_admin_booking_cancel;
DELIMITER $$
CREATE PROCEDURE sp_admin_booking_cancel(
  IN p_booking_id BIGINT UNSIGNED,
  IN p_reason     TEXT,
  IN p_admin_id   BIGINT UNSIGNED
)
BEGIN
  DECLARE v_prop_id BIGINT UNSIGNED;
  DECLARE v_check_in DATE;
  DECLARE v_check_out DATE;

  SELECT property_id, check_in_date, check_out_date
  INTO v_prop_id, v_check_in, v_check_out
  FROM bookings
  WHERE id = p_booking_id;

  IF v_prop_id IS NOT NULL THEN
    -- Cancel booking
    UPDATE bookings
    SET booking_status = 'cancelled',
        payment_status = 'refunded',
        cancellation_reason = p_reason,
        cancelled_by = p_admin_id,
        cancelled_at = NOW(),
        updated_by = p_admin_id,
        updated_at = NOW()
    WHERE id = p_booking_id;

    -- Release availability
    UPDATE property_availability
    SET is_available = 1,
        updated_by = p_admin_id,
        updated_at = NOW()
    WHERE property_id = v_prop_id
      AND date >= v_check_in
      AND date < v_check_out;

    SELECT 1 AS success, 'Booking cancelled and dates unblocked by admin' AS message;
  ELSE
    SELECT 0 AS success, 'Booking not found' AS message;
  END IF;
END$$
DELIMITER ;
