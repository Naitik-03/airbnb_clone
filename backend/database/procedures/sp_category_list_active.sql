DROP PROCEDURE IF EXISTS sp_category_list_active;
DELIMITER $$
CREATE PROCEDURE sp_category_list_active()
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
  WHERE status_flag = 1
  ORDER BY display_order ASC, name ASC;
END$$
DELIMITER ;
