DROP PROCEDURE IF EXISTS sp_user_update_avatar;
DELIMITER $$
CREATE PROCEDURE sp_user_update_avatar(
  IN p_user_id    BIGINT UNSIGNED,
  IN p_avatar_url VARCHAR(500),
  IN p_updated_by BIGINT UNSIGNED
)
BEGIN
  UPDATE users
     SET avatar_url = p_avatar_url,
         updated_by = p_updated_by,
         updated_at = NOW()
   WHERE id = p_user_id
     AND status_flag = 1;

  SELECT
    id,
    first_name,
    last_name,
    email,
    avatar_url,
    updated_at
  FROM users
  WHERE id = p_user_id
    AND status_flag = 1;
END$$
DELIMITER ;
