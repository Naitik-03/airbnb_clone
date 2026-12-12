DROP PROCEDURE IF EXISTS sp_user_get_by_email;
DELIMITER $$
CREATE PROCEDURE sp_user_get_by_email(
  IN p_email VARCHAR(255)
)
BEGIN
  SELECT
    id,
    first_name,
    last_name,
    email,
    phone,
    password_hash,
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
  WHERE email = LOWER(TRIM(p_email))
    AND status_flag = 1
  LIMIT 1;
END$$
DELIMITER ;
