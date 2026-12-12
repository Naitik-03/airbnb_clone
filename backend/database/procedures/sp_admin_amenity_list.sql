DROP PROCEDURE IF EXISTS sp_admin_amenity_list;
DELIMITER $$
CREATE PROCEDURE sp_admin_amenity_list()
BEGIN
  SELECT
    id,
    name,
    icon_name,
    category_group,
    status_flag,
    created_at,
    updated_at
  FROM amenities
  ORDER BY category_group ASC, name ASC;
END$$
DELIMITER ;
