DROP PROCEDURE IF EXISTS sp_amenity_list_active;
DELIMITER $$
CREATE PROCEDURE sp_amenity_list_active()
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
  WHERE status_flag = 1
  ORDER BY category_group ASC, name ASC;
END$$
DELIMITER ;
