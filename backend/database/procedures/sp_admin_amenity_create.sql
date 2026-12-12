DROP PROCEDURE IF EXISTS sp_admin_amenity_create;
DELIMITER $$
CREATE PROCEDURE sp_admin_amenity_create(
  IN p_name           VARCHAR(100),
  IN p_icon_name      VARCHAR(100),
  IN p_category_group VARCHAR(50),
  IN p_created_by     BIGINT UNSIGNED
)
BEGIN
  INSERT INTO amenities (
    name,
    icon_name,
    category_group,
    status_flag,
    created_by,
    updated_by,
    created_at,
    updated_at
  ) VALUES (
    p_name,
    p_icon_name,
    IFNULL(p_category_group, 'General'),
    1,
    p_created_by,
    p_created_by,
    NOW(),
    NOW()
  );

  SELECT * FROM amenities WHERE id = LAST_INSERT_ID();
END$$
DELIMITER ;
