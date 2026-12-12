DROP PROCEDURE IF EXISTS sp_admin_banner_create;
DELIMITER $$
CREATE PROCEDURE sp_admin_banner_create(
  IN p_title         VARCHAR(255),
  IN p_subtitle      VARCHAR(255),
  IN p_image_url     VARCHAR(500),
  IN p_link_url      VARCHAR(500),
  IN p_display_order INT,
  IN p_created_by    BIGINT UNSIGNED
)
BEGIN
  INSERT INTO homepage_banners (
    title,
    subtitle,
    image_url,
    link_url,
    display_order,
    status_flag,
    created_by,
    updated_by,
    created_at,
    updated_at
  ) VALUES (
    p_title,
    p_subtitle,
    p_image_url,
    p_link_url,
    IFNULL(p_display_order, 0),
    1,
    p_created_by,
    p_created_by,
    NOW(),
    NOW()
  );

  SELECT * FROM homepage_banners WHERE id = LAST_INSERT_ID();
END$$
DELIMITER ;
