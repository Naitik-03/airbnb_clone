DROP PROCEDURE IF EXISTS sp_house_rule_remove;
DELIMITER $$
CREATE PROCEDURE sp_house_rule_remove(
  IN p_rule_id    BIGINT UNSIGNED,
  IN p_updated_by BIGINT UNSIGNED
)
BEGIN
  UPDATE house_rules
     SET status_flag = 0,
         updated_by  = p_updated_by,
         updated_at  = NOW()
   WHERE id = p_rule_id
     AND status_flag = 1;

  SELECT ROW_COUNT() AS affected_rows;
END$$
DELIMITER ;
