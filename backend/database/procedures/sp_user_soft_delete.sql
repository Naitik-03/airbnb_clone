DROP PROCEDURE IF EXISTS sp_user_soft_delete;
DELIMITER $$
CREATE PROCEDURE sp_user_soft_delete(
  IN p_user_id    BIGINT UNSIGNED,
  IN p_updated_by BIGINT UNSIGNED
)
BEGIN
  UPDATE users
     SET status_flag = 0,
         updated_by  = p_updated_by,
         updated_at  = NOW()
   WHERE id = p_user_id
     AND status_flag = 1;

  SELECT ROW_COUNT() AS affected_rows;
END$$
DELIMITER ;
