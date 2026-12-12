DROP PROCEDURE IF EXISTS sp_booking_cancel;
DELIMITER $$
CREATE PROCEDURE sp_booking_cancel(
  IN p_booking_id           BIGINT UNSIGNED,
  IN p_cancelled_by         BIGINT UNSIGNED,
  IN p_cancellation_reason  TEXT
)
BEGIN
  DECLARE v_property_id BIGINT UNSIGNED;
  DECLARE v_check_in_date DATE;
  DECLARE v_check_out_date DATE;
  DECLARE v_booking_status VARCHAR(20);
  DECLARE v_curr_date DATE;

  -- 1. Fetch booking details
  SELECT
    property_id,
    check_in_date,
    check_out_date,
    booking_status
  INTO
    v_property_id,
    v_check_in_date,
    v_check_out_date,
    v_booking_status
  FROM bookings
  WHERE id = p_booking_id
    AND status_flag = 1
  LIMIT 1;

  IF v_property_id IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Booking not found.';
  END IF;

  IF v_booking_status = 'cancelled' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Booking is already cancelled.';
  END IF;

  -- 2. Update booking record
  UPDATE bookings
  SET booking_status = 'cancelled',
      payment_status = 'refunded',
      cancellation_reason = p_cancellation_reason,
      cancelled_by = p_cancelled_by,
      cancelled_at = NOW(),
      updated_by = p_cancelled_by,
      updated_at = NOW()
  WHERE id = p_booking_id;

  -- 3. Release blocked dates in property_availability (Task 6.10)
  SET v_curr_date = v_check_in_date;
  WHILE v_curr_date < v_check_out_date DO
    UPDATE property_availability
    SET is_available = 1,
        updated_by = p_cancelled_by,
        updated_at = NOW()
    WHERE property_id = v_property_id
      AND date = v_curr_date;

    SET v_curr_date = DATE_ADD(v_curr_date, INTERVAL 1 DAY);
  END WHILE;

  -- 4. Return updated booking details
  SELECT
    b.*,
    p.title AS property_title,
    p.city AS property_city,
    p.state AS property_state
  FROM bookings b
  INNER JOIN properties p ON b.property_id = p.id
  WHERE b.id = p_booking_id;
END$$
DELIMITER ;
