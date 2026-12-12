DROP PROCEDURE IF EXISTS sp_admin_banner_list;
DELIMITER $$
CREATE PROCEDURE sp_admin_banner_list()
BEGIN
  SELECT
    id,
    title,
    subtitle,
    image_url,
    link_url,
    display_order,
    status_flag,
    created_at,
    updated_at
  FROM homepage_banners
  ORDER BY display_order ASC, id DESC;
END$$
DELIMITER ;
