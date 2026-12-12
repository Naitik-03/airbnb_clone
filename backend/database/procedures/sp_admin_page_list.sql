DROP PROCEDURE IF EXISTS sp_admin_page_list;
DELIMITER $$
CREATE PROCEDURE sp_admin_page_list()
BEGIN
  SELECT
    id,
    slug,
    title,
    content,
    status_flag,
    created_at,
    updated_at
  FROM static_pages
  ORDER BY id ASC;
END$$
DELIMITER ;
