DROP PROCEDURE IF EXISTS sp_admin_user_update_role;
DELIMITER $$
CREATE PROCEDURE sp_admin_user_update_role(
  IN p_user_id    BIGINT UNSIGNED,
  IN p_role       VARCHAR(20),
  IN p_updated_by BIGINT UNSIGNED
)
BEGIN
  UPDATE users
  SET role = p_role,
      is_host = CASE WHEN p_role = 'host' THEN 1 ELSE is_host END,
      updated_by = p_updated_by,
      updated_at = NOW()
  WHERE id = p_user_id;

  SELECT
    ROW_COUNT() AS affected_rows,
    p_user_id AS user_id,
    p_role AS role;
END$$
DELIMITER ;
