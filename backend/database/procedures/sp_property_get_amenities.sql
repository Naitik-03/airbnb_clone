DROP PROCEDURE IF EXISTS sp_property_get_amenities;
DELIMITER $$
CREATE PROCEDURE sp_property_get_amenities(
  IN p_property_id BIGINT UNSIGNED
)
BEGIN
  SELECT
    a.id,
    a.name,
    a.icon_name,
    a.category_group
  FROM property_amenities pa
  INNER JOIN amenities a ON pa.amenity_id = a.id AND a.status_flag = 1
  WHERE pa.property_id = p_property_id
    AND pa.status_flag = 1
  ORDER BY a.category_group ASC, a.name ASC;
END$$
DELIMITER ;
