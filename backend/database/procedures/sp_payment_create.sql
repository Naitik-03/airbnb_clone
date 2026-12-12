DROP PROCEDURE IF EXISTS sp_payment_create;
DELIMITER $$
CREATE PROCEDURE sp_payment_create(
  IN p_booking_id       BIGINT UNSIGNED,
  IN p_user_id          BIGINT UNSIGNED,
  IN p_amount           DECIMAL(10,2),
  IN p_payment_method   VARCHAR(50),
  IN p_payment_gateway  VARCHAR(50),
  IN p_transaction_id   VARCHAR(255),
  IN p_payment_status   VARCHAR(20),
  IN p_created_by       BIGINT UNSIGNED
)
BEGIN
  DECLARE v_payment_id BIGINT UNSIGNED;

  INSERT INTO payments (
    booking_id,
    user_id,
    amount,
    payment_method,
    payment_gateway,
    transaction_id,
    payment_status,
    payment_date,
    status_flag,
    created_by,
    updated_by,
    created_at,
    updated_at
  ) VALUES (
    p_booking_id,
    p_user_id,
    p_amount,
    IFNULL(p_payment_method, 'card'),
    IFNULL(p_payment_gateway, 'simulated'),
    p_transaction_id,
    IFNULL(p_payment_status, 'success'),
    NOW(),
    1,
    p_created_by,
    p_created_by,
    NOW(),
    NOW()
  );

  SET v_payment_id = LAST_INSERT_ID();

  -- Update booking with payment info
  UPDATE bookings
  SET payment_id = p_transaction_id,
      payment_method = IFNULL(p_payment_method, 'card'),
      payment_status = 'paid',
      updated_by = p_created_by,
      updated_at = NOW()
  WHERE id = p_booking_id;

  SELECT *
  FROM payments
  WHERE id = v_payment_id;
END$$
DELIMITER ;
