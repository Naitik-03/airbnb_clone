DROP PROCEDURE IF EXISTS sp_property_get_by_id;
DELIMITER $$
CREATE PROCEDURE sp_property_get_by_id(
  IN p_property_id BIGINT UNSIGNED
)
BEGIN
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
    u.avatar_url AS host_avatar_url,
    u.is_superhost AS host_is_superhost,
    u.response_rate AS host_response_rate,
    u.response_time AS host_response_time,
    u.created_at AS host_since
  FROM properties p
  INNER JOIN users u ON p.host_id = u.id AND u.status_flag = 1
  WHERE p.id = p_property_id
    AND p.status_flag = 1
  LIMIT 1;
END$$
DELIMITER ;
