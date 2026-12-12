DROP PROCEDURE IF EXISTS sp_admin_user_toggle_status;
DELIMITER $$
CREATE PROCEDURE sp_admin_user_toggle_status(
  IN p_user_id     BIGINT UNSIGNED,
  IN p_status_flag TINYINT(1),
  IN p_updated_by  BIGINT UNSIGNED
)
BEGIN
  UPDATE users
  SET status_flag = p_status_flag,
      updated_by = p_updated_by,
      updated_at = NOW()
  WHERE id = p_user_id;

  SELECT
    ROW_COUNT() AS affected_rows,
    p_user_id AS user_id,
    p_status_flag AS status_flag;
END$$
DELIMITER ;
