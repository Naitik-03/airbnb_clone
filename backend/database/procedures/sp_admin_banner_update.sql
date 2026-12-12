DROP PROCEDURE IF EXISTS sp_admin_banner_update;
DELIMITER $$
CREATE PROCEDURE sp_admin_banner_update(
  IN p_id            BIGINT UNSIGNED,
  IN p_title         VARCHAR(255),
  IN p_subtitle      VARCHAR(255),
  IN p_image_url     VARCHAR(500),
  IN p_link_url      VARCHAR(500),
  IN p_display_order INT,
  IN p_status_flag   TINYINT(1),
  IN p_updated_by    BIGINT UNSIGNED
)
BEGIN
  UPDATE homepage_banners
  SET
    title = IFNULL(p_title, title),
    subtitle = IFNULL(p_subtitle, subtitle),
    image_url = IFNULL(p_image_url, image_url),
    link_url = IFNULL(p_link_url, link_url),
    display_order = IFNULL(p_display_order, display_order),
    status_flag = IFNULL(p_status_flag, status_flag),
    updated_by = p_updated_by,
    updated_at = NOW()
  WHERE id = p_id;

  SELECT * FROM homepage_banners WHERE id = p_id;
END$$
DELIMITER ;
