DROP PROCEDURE IF EXISTS sp_property_get_full_detail;
DELIMITER $$
CREATE PROCEDURE sp_property_get_full_detail(
  IN p_property_id BIGINT UNSIGNED
)
BEGIN
  -- 1. Property and Host details
  SELECT
    p.id,
    p.host_id,
    p.title,
    p.description,
    p.property_type,
    p.place_type,
    p.address_line1,
    p.address_line2,
    p.city,
    p.state,
    p.country,
    p.pincode,
    p.latitude,
    p.longitude,
    p.max_guests,
    p.bedrooms,
    p.beds,
    p.bathrooms,
    p.price_per_night,
    p.cleaning_fee,
    p.service_fee_percent,
    p.weekly_discount,
    p.monthly_discount,
    p.currency,
    p.check_in_time,
    p.check_out_time,
    p.min_nights,
    p.max_nights,
    p.cancellation_policy,
    p.is_featured,
    p.is_approved,
    p.avg_rating,
    p.total_reviews,
    p.total_bookings,
    p.status_flag,
    p.created_at,
    p.updated_at,
    u.first_name AS host_first_name,
    u.last_name AS host_last_name,
    u.email AS host_email,
    u.phone AS host_phone,
    u.avatar_url AS host_avatar_url,
    u.is_superhost AS host_is_superhost,
    u.is_verified AS host_is_verified,
    u.response_rate AS host_response_rate,
    u.response_time AS host_response_time,
    u.created_at AS host_since
  FROM properties p
  INNER JOIN users u ON p.host_id = u.id AND u.status_flag = 1
  WHERE p.id = p_property_id AND p.status_flag = 1
  LIMIT 1;

  -- 2. Property Images
  SELECT id, property_id, image_url, caption, display_order, is_cover
  FROM property_images
  WHERE property_id = p_property_id AND status_flag = 1
  ORDER BY is_cover DESC, display_order ASC, id ASC;

  -- 3. Property Amenities
  SELECT a.id, a.name, a.icon_name, a.category_group
  FROM amenities a
  INNER JOIN property_amenities pa ON a.id = pa.amenity_id AND pa.status_flag = 1
  WHERE pa.property_id = p_property_id AND a.status_flag = 1
  ORDER BY a.category_group ASC, a.name ASC;

  -- 4. House Rules
  SELECT id, property_id, rule_text
  FROM house_rules
  WHERE property_id = p_property_id AND status_flag = 1
  ORDER BY id ASC;

  -- 5. Categories
  SELECT c.id, c.name, c.slug, c.icon_url
  FROM categories c
  INNER JOIN property_categories pc ON c.id = pc.category_id AND pc.status_flag = 1
  WHERE pc.property_id = p_property_id AND c.status_flag = 1;
END$$
DELIMITER ;
