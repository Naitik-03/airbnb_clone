DROP PROCEDURE IF EXISTS sp_user_create;
DELIMITER $$
CREATE PROCEDURE sp_user_create(
  IN p_first_name    VARCHAR(100),
  IN p_last_name     VARCHAR(100),
  IN p_email         VARCHAR(255),
  IN p_phone         VARCHAR(20),
  IN p_password_hash VARCHAR(255),
  IN p_avatar_url    VARCHAR(500),
  IN p_date_of_birth DATE,
  IN p_gender        ENUM('male', 'female', 'other'),
  IN p_role          ENUM('guest', 'host', 'admin'),
  IN p_created_by    BIGINT UNSIGNED
)
BEGIN
  DECLARE v_new_id BIGINT UNSIGNED;
  DECLARE v_role ENUM('guest', 'host', 'admin');

  SET v_role = IFNULL(p_role, 'guest');

  INSERT INTO users (
    first_name,
    last_name,
    email,
    phone,
    password_hash,
    avatar_url,
    date_of_birth,
    gender,
    role,
    status_flag,
    created_by,
    updated_by,
    created_at,
    updated_at
  ) VALUES (
    p_first_name,
    p_last_name,
    LOWER(TRIM(p_email)),
    p_phone,
    p_password_hash,
    p_avatar_url,
    p_date_of_birth,
    p_gender,
    v_role,
    1,
    p_created_by,
    p_created_by,
    NOW(),
    NOW()
  );

  SET v_new_id = LAST_INSERT_ID();

  -- If self-registered without created_by, update created_by/updated_by to the new user id
  IF p_created_by IS NULL THEN
    UPDATE users
       SET created_by = v_new_id,
           updated_by = v_new_id
     WHERE id = v_new_id;
  END IF;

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
  WHERE id = v_new_id;
END$$
DELIMITER ;
