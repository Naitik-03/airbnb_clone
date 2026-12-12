DROP PROCEDURE IF EXISTS sp_property_soft_delete;
DELIMITER $$
CREATE PROCEDURE sp_property_soft_delete(
  IN p_property_id BIGINT UNSIGNED,
  IN p_host_id     BIGINT UNSIGNED,
  IN p_updated_by  BIGINT UNSIGNED
)
BEGIN
  UPDATE properties
     SET status_flag = 0,
         updated_by  = p_updated_by,
         updated_at  = NOW()
   WHERE id = p_property_id
     AND host_id = p_host_id
     AND status_flag = 1;

  SELECT ROW_COUNT() AS affected_rows;
END$$
DELIMITER ;
