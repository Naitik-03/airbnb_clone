DROP PROCEDURE IF EXISTS sp_user_set_host;
DELIMITER $$
CREATE PROCEDURE sp_user_set_host(
  IN p_user_id    BIGINT UNSIGNED,
  IN p_updated_by BIGINT UNSIGNED
)
BEGIN
  UPDATE users
     SET is_host    = 1,
         role       = CASE WHEN role = 'admin' THEN 'admin' ELSE 'host' END,
         updated_by = p_updated_by,
         updated_at = NOW()
   WHERE id = p_user_id
     AND status_flag = 1;

  SELECT
    id,
    first_name,
    last_name,
    email,
    is_host,
    role,
    updated_at
  FROM users
  WHERE id = p_user_id
    AND status_flag = 1;
END$$
DELIMITER ;
