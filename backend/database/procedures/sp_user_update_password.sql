DROP PROCEDURE IF EXISTS sp_user_update_password;
DELIMITER $$
CREATE PROCEDURE sp_user_update_password(
  IN p_user_id       BIGINT UNSIGNED,
  IN p_password_hash VARCHAR(255),
  IN p_updated_by    BIGINT UNSIGNED
)
BEGIN
  UPDATE users
     SET password_hash = p_password_hash,
         updated_by    = p_updated_by,
         updated_at    = NOW()
   WHERE id = p_user_id
     AND status_flag = 1;

  SELECT ROW_COUNT() AS affected_rows;
END$$
DELIMITER ;
