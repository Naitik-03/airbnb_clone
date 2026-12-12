DROP PROCEDURE IF EXISTS sp_property_list_by_host;
DELIMITER $$
CREATE PROCEDURE sp_property_list_by_host(
  IN p_host_id BIGINT UNSIGNED
)
BEGIN
  SELECT
    p.id,
    p.host_id,
    p.title,
    p.description,
    p.property_type,
    p.place_type,
    p.city,
    p.state,
    p.country,
    p.price_per_night,
    p.max_guests,
    p.bedrooms,
    p.beds,
    p.bathrooms,
    p.is_approved,
    p.is_featured,
    p.avg_rating,
    p.total_reviews,
    p.status_flag,
    p.created_at,
    p.updated_at,
    (
      SELECT pi.image_url
      FROM property_images pi
      WHERE pi.property_id = p.id
        AND pi.status_flag = 1
      ORDER BY pi.is_cover DESC, pi.display_order ASC, pi.id ASC
      LIMIT 1
    ) AS cover_image
  FROM properties p
  WHERE p.host_id = p_host_id
    AND p.status_flag = 1
  ORDER BY p.created_at DESC;
END$$
DELIMITER ;
