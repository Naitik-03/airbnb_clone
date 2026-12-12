DROP PROCEDURE IF EXISTS sp_property_calculate_price;
DELIMITER $$
CREATE PROCEDURE sp_property_calculate_price(
  IN p_property_id BIGINT UNSIGNED,
  IN p_check_in    DATE,
  IN p_check_out   DATE,
  IN p_guests      INT
)
BEGIN
  DECLARE v_nights INT;
  DECLARE v_price_per_night DECIMAL(10,2);
  DECLARE v_cleaning_fee DECIMAL(10,2);
  DECLARE v_service_fee_pct DECIMAL(5,2);
  DECLARE v_weekly_disc_pct DECIMAL(5,2);
  DECLARE v_monthly_disc_pct DECIMAL(5,2);
  DECLARE v_currency VARCHAR(3);
  DECLARE v_base_price DECIMAL(10,2);
  DECLARE v_service_fee DECIMAL(10,2);
  DECLARE v_discount_pct DECIMAL(5,2);
  DECLARE v_discount_amount DECIMAL(10,2);
  DECLARE v_tax_amount DECIMAL(10,2);
  DECLARE v_total DECIMAL(10,2);

  -- Validate dates
  SET v_nights = DATEDIFF(p_check_out, p_check_in);
  IF v_nights <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Check-out date must be after check-in date';
  END IF;

  SELECT
    price_per_night,
    cleaning_fee,
    service_fee_percent,
    weekly_discount,
    monthly_discount,
    currency
  INTO
    v_price_per_night,
    v_cleaning_fee,
    v_service_fee_pct,
    v_weekly_disc_pct,
    v_monthly_disc_pct,
    v_currency
  FROM properties
  WHERE id = p_property_id AND status_flag = 1
  LIMIT 1;

  IF v_price_per_night IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Property not found';
  END IF;

  SET v_base_price = v_nights * v_price_per_night;
  SET v_service_fee = ROUND(v_base_price * (v_service_fee_pct / 100), 2);

  IF v_nights >= 30 THEN
    SET v_discount_pct = v_monthly_disc_pct;
  ELSEIF v_nights >= 7 THEN
    SET v_discount_pct = v_weekly_disc_pct;
  ELSE
    SET v_discount_pct = 0.00;
  END IF;

  SET v_discount_amount = ROUND(v_base_price * (v_discount_pct / 100), 2);
  SET v_tax_amount = ROUND((v_base_price + v_cleaning_fee + v_service_fee - v_discount_amount) * 0.18, 2);
  SET v_total = v_base_price + v_cleaning_fee + v_service_fee + v_tax_amount - v_discount_amount;

  SELECT
    p_property_id AS property_id,
    p_check_in AS check_in,
    p_check_out AS check_out,
    IFNULL(p_guests, 1) AS guests,
    v_nights AS num_nights,
    v_price_per_night AS price_per_night,
    v_base_price AS base_price,
    v_cleaning_fee AS cleaning_fee,
    v_service_fee AS service_fee,
    v_service_fee_pct AS service_fee_percent,
    v_discount_pct AS discount_percent,
    v_discount_amount AS discount_amount,
    v_tax_amount AS taxes,
    v_total AS total_price,
    v_currency AS currency;
END$$
DELIMITER ;
