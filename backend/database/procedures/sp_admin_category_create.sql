DROP PROCEDURE IF EXISTS sp_admin_category_create;
DELIMITER $$
CREATE PROCEDURE sp_admin_category_create(
  IN p_name          VARCHAR(100),
  IN p_slug          VARCHAR(100),
  IN p_icon_url      VARCHAR(255),
  IN p_display_order INT,
  IN p_created_by    BIGINT UNSIGNED
)
BEGIN
  INSERT INTO categories (
    name,
    slug,
    icon_url,
    display_order,
    status_flag,
    created_by,
    updated_by,
    created_at,
    updated_at
  ) VALUES (
    p_name,
    p_slug,
    p_icon_url,
    IFNULL(p_display_order, 0),
    1,
    p_created_by,
    p_created_by,
    NOW(),
    NOW()
  );

  SELECT * FROM categories WHERE id = LAST_INSERT_ID();
END$$
DELIMITER ;
