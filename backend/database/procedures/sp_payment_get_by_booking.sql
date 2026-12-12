DROP PROCEDURE IF EXISTS sp_payment_get_by_booking;
DELIMITER $$
CREATE PROCEDURE sp_payment_get_by_booking(
  IN p_booking_id BIGINT UNSIGNED
)
BEGIN
  SELECT *
  FROM payments
  WHERE booking_id = p_booking_id
    AND status_flag = 1
  ORDER BY id DESC;
END$$
DELIMITER ;
