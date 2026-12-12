DROP PROCEDURE IF EXISTS sp_booking_create;
DELIMITER $$
CREATE PROCEDURE sp_booking_create(
  IN p_booking_code     VARCHAR(20),
  IN p_property_id      BIGINT UNSIGNED,
  IN p_guest_id         BIGINT UNSIGNED,
  IN p_host_id          BIGINT UNSIGNED,
  IN p_check_in_date    DATE,
  IN p_check_out_date   DATE,
  IN p_num_guests       INT,
  IN p_num_adults       INT,
  IN p_num_children     INT,
  IN p_num_infants      INT,
  IN p_num_pets         INT,
  IN p_num_nights       INT,
  IN p_price_per_night  DECIMAL(10,2),
  IN p_subtotal         DECIMAL(10,2),
  IN p_cleaning_fee     DECIMAL(10,2),
  IN p_service_fee      DECIMAL(10,2),
  IN p_taxes            DECIMAL(10,2),
  IN p_discount_amount  DECIMAL(10,2),
  IN p_total_amount     DECIMAL(10,2),
  IN p_currency         VARCHAR(3),
  IN p_booking_status   VARCHAR(20),
  IN p_payment_status   VARCHAR(20),
  IN p_payment_method   VARCHAR(50),
  IN p_guest_message    TEXT,
  IN p_created_by       BIGINT UNSIGNED
)
BEGIN
  DECLARE v_conflict_count INT DEFAULT 0;
  DECLARE v_curr_date DATE;
  DECLARE v_booking_id BIGINT UNSIGNED;

  -- 1. Check double-booking conflicts with existing active bookings
  SELECT COUNT(*) INTO v_conflict_count
  FROM bookings b
  WHERE b.property_id = p_property_id
    AND b.status_flag = 1
    AND b.booking_status IN ('pending', 'confirmed')
    AND b.check_in_date < p_check_out_date
    AND b.check_out_date > p_check_in_date;

  IF v_conflict_count > 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Selected dates are already booked for this property.';
  END IF;

  -- 2. Check blocked dates in property_availability
  SELECT COUNT(*) INTO v_conflict_count
  FROM property_availability pa
  WHERE pa.property_id = p_property_id
    AND pa.status_flag = 1
    AND pa.is_available = 0
    AND pa.date >= p_check_in_date
    AND pa.date < p_check_out_date;

  IF v_conflict_count > 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'One or more dates are unavailable for booking.';
  END IF;

  -- 3. Insert into bookings
  INSERT INTO bookings (
    booking_code,
    property_id,
    guest_id,
    host_id,
    check_in_date,
    check_out_date,
    num_guests,
    num_adults,
    num_children,
    num_infants,
    num_pets,
    num_nights,
    price_per_night,
    subtotal,
    cleaning_fee,
    service_fee,
    taxes,
    discount_amount,
    total_amount,
    currency,
    booking_status,
    payment_status,
    payment_method,
    guest_message,
    status_flag,
    created_by,
    updated_by,
    created_at,
    updated_at
  ) VALUES (
    p_booking_code,
    p_property_id,
    p_guest_id,
    p_host_id,
    p_check_in_date,
    p_check_out_date,
    IFNULL(p_num_guests, 1),
    IFNULL(p_num_adults, 1),
    IFNULL(p_num_children, 0),
    IFNULL(p_num_infants, 0),
    IFNULL(p_num_pets, 0),
    p_num_nights,
    p_price_per_night,
    p_subtotal,
    IFNULL(p_cleaning_fee, 0.00),
    IFNULL(p_service_fee, 0.00),
    IFNULL(p_taxes, 0.00),
    IFNULL(p_discount_amount, 0.00),
    p_total_amount,
    IFNULL(p_currency, 'INR'),
    IFNULL(p_booking_status, 'confirmed'),
    IFNULL(p_payment_status, 'paid'),
    p_payment_method,
    p_guest_message,
    1,
    p_created_by,
    p_created_by,
    NOW(),
    NOW()
  );

  SET v_booking_id = LAST_INSERT_ID();

  -- 4. Date blocking logic: Block dates in property_availability
  SET v_curr_date = p_check_in_date;
  WHILE v_curr_date < p_check_out_date DO
    INSERT INTO property_availability (
      property_id,
      date,
      is_available,
      status_flag,
      created_by,
      updated_by,
      created_at,
      updated_at
    ) VALUES (
      p_property_id,
      v_curr_date,
      0,
      1,
      p_created_by,
      p_created_by,
      NOW(),
      NOW()
    )
    ON DUPLICATE KEY UPDATE
      is_available = 0,
      updated_by = p_created_by,
      updated_at = NOW();

    SET v_curr_date = DATE_ADD(v_curr_date, INTERVAL 1 DAY);
  END WHILE;

  -- 5. Update property stats
  UPDATE properties
  SET total_bookings = total_bookings + 1,
      updated_at = NOW()
  WHERE id = p_property_id;

  -- 6. Return created booking
  SELECT
    b.*,
    p.title AS property_title,
    p.address_line1 AS property_address,
    p.city AS property_city,
    p.state AS property_state,
    p.country AS property_country,
    p.cancellation_policy,
    p.check_in_time,
    p.check_out_time,
    u_host.first_name AS host_first_name,
    u_host.last_name AS host_last_name,
    u_host.email AS host_email,
    u_host.phone AS host_phone,
    u_host.avatar_url AS host_avatar_url,
    u_guest.first_name AS guest_first_name,
    u_guest.last_name AS guest_last_name,
    u_guest.email AS guest_email,
    u_guest.phone AS guest_phone
  FROM bookings b
  INNER JOIN properties p ON b.property_id = p.id
  INNER JOIN users u_host ON b.host_id = u_host.id
  INNER JOIN users u_guest ON b.guest_id = u_guest.id
  WHERE b.id = v_booking_id;
END$$
DELIMITER ;
