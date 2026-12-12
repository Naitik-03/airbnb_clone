DROP PROCEDURE IF EXISTS sp_admin_category_list;
DELIMITER $$
CREATE PROCEDURE sp_admin_category_list()
BEGIN
  SELECT
    id,
    name,
    slug,
    icon_url,
    display_order,
    status_flag,
    created_at,
    updated_at
  FROM categories
  ORDER BY display_order ASC, name ASC;
END$$
DELIMITER ;
