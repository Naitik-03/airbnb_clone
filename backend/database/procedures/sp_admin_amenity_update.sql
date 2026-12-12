DROP PROCEDURE IF EXISTS sp_admin_amenity_update;
DELIMITER $$
CREATE PROCEDURE sp_admin_amenity_update(
  IN p_id             BIGINT UNSIGNED,
  IN p_name           VARCHAR(100),
  IN p_icon_name      VARCHAR(100),
  IN p_category_group VARCHAR(50),
  IN p_status_flag    TINYINT(1),
  IN p_updated_by     BIGINT UNSIGNED
)
BEGIN
  UPDATE amenities
  SET name = IFNULL(p_name, name),
      icon_name = IFNULL(p_icon_name, icon_name),
      category_group = IFNULL(p_category_group, category_group),
      status_flag = IFNULL(p_status_flag, status_flag),
      updated_by = p_updated_by,
      updated_at = NOW()
  WHERE id = p_id;

  SELECT * FROM amenities WHERE id = p_id;
END$$
DELIMITER ;
