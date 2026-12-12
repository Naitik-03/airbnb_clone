DROP PROCEDURE IF EXISTS sp_booking_update_status;
DELIMITER $$
CREATE PROCEDURE sp_booking_update_status(
  IN p_booking_id      BIGINT UNSIGNED,
  IN p_booking_status  VARCHAR(20),
  IN p_payment_status  VARCHAR(20),
  IN p_updated_by      BIGINT UNSIGNED
)
BEGIN
  UPDATE bookings
  SET booking_status = IFNULL(p_booking_status, booking_status),
      payment_status = IFNULL(p_payment_status, payment_status),
      updated_by = p_updated_by,
      updated_at = NOW()
  WHERE id = p_booking_id
    AND status_flag = 1;

  SELECT
    ROW_COUNT() AS affected_rows,
    p_booking_id AS booking_id,
    p_booking_status AS booking_status,
    p_payment_status AS payment_status;
END$$
DELIMITER ;
