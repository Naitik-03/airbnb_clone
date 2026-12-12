DROP PROCEDURE IF EXISTS sp_admin_page_update;
DELIMITER $$
CREATE PROCEDURE sp_admin_page_update(
  IN p_slug       VARCHAR(100),
  IN p_title      VARCHAR(255),
  IN p_content    LONGTEXT,
  IN p_updated_by BIGINT UNSIGNED
)
BEGIN
  UPDATE static_pages
  SET
    title = IFNULL(p_title, title),
    content = IFNULL(p_content, content),
    updated_by = p_updated_by,
    updated_at = NOW()
  WHERE slug = p_slug;

  SELECT id, slug, title, content, status_flag, created_at, updated_at
  FROM static_pages
  WHERE slug = p_slug;
END$$
DELIMITER ;
