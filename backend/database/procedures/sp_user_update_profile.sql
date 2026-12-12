DROP PROCEDURE IF EXISTS sp_user_update_profile;
DELIMITER $$
CREATE PROCEDURE sp_user_update_profile(
  IN p_user_id       BIGINT UNSIGNED,
  IN p_first_name    VARCHAR(100),
  IN p_last_name     VARCHAR(100),
  IN p_phone         VARCHAR(20),
  IN p_date_of_birth DATE,
  IN p_gender        ENUM('male', 'female', 'other'),
  IN p_about         TEXT,
  IN p_address       TEXT,
  IN p_city          VARCHAR(100),
  IN p_state         VARCHAR(100),
  IN p_country       VARCHAR(100),
  IN p_updated_by    BIGINT UNSIGNED
)
BEGIN
  UPDATE users
     SET first_name    = IFNULL(p_first_name, first_name),
         last_name     = IFNULL(p_last_name, last_name),
         phone         = IFNULL(p_phone, phone),
         date_of_birth = IFNULL(p_date_of_birth, date_of_birth),
         gender        = IFNULL(p_gender, gender),
         about         = IFNULL(p_about, about),
         address       = IFNULL(p_address, address),
         city          = IFNULL(p_city, city),
         state         = IFNULL(p_state, state),
         country       = IFNULL(p_country, country),
         updated_by    = p_updated_by,
         updated_at    = NOW()
   WHERE id = p_user_id
     AND status_flag = 1;

  SELECT
    id,
    first_name,
    last_name,
    email,
    phone,
    avatar_url,
    date_of_birth,
    gender,
    about,
    address,
    city,
    state,
    country,
    is_host,
    is_superhost,
    is_verified,
    role,
    response_rate,
    response_time,
    status_flag,
    created_by,
    updated_by,
    created_at,
    updated_at
  FROM users
  WHERE id = p_user_id
    AND status_flag = 1;
END$$
DELIMITER ;
