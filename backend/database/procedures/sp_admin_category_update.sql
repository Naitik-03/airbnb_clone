DROP PROCEDURE IF EXISTS sp_admin_category_update;
DELIMITER $$
CREATE PROCEDURE sp_admin_category_update(
  IN p_id            BIGINT UNSIGNED,
  IN p_name          VARCHAR(100),
  IN p_slug          VARCHAR(100),
  IN p_icon_url      VARCHAR(255),
  IN p_display_order INT,
  IN p_status_flag   TINYINT(1),
  IN p_updated_by    BIGINT UNSIGNED
)
BEGIN
  UPDATE categories
  SET name = IFNULL(p_name, name),
      slug = IFNULL(p_slug, slug),
      icon_url = IFNULL(p_icon_url, icon_url),
      display_order = IFNULL(p_display_order, display_order),
      status_flag = IFNULL(p_status_flag, status_flag),
      updated_by = p_updated_by,
      updated_at = NOW()
  WHERE id = p_id;

  SELECT * FROM categories WHERE id = p_id;
END$$
DELIMITER ;
