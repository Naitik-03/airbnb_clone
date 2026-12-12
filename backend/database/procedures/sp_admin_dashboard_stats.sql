DROP PROCEDURE IF EXISTS sp_admin_dashboard_stats;
DELIMITER $$
CREATE PROCEDURE sp_admin_dashboard_stats()
BEGIN
  SELECT
    -- Users metrics
    (SELECT COUNT(*) FROM users WHERE status_flag = 1) AS total_users,
    (SELECT COUNT(*) FROM users WHERE is_host = 1 AND status_flag = 1) AS total_hosts,
    (SELECT COUNT(*) FROM users WHERE is_host = 0 AND role = 'guest' AND status_flag = 1) AS total_guests,
    (SELECT COUNT(*) FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) AND status_flag = 1) AS new_users_30d,

    -- Listings metrics
    (SELECT COUNT(*) FROM properties WHERE status_flag = 1) AS total_listings,
    (SELECT COUNT(*) FROM properties WHERE is_active = 1 AND status_flag = 1) AS active_listings,
    (SELECT COUNT(*) FROM properties WHERE is_approved = 0 AND status_flag = 1) AS pending_approval_listings,
    (SELECT COUNT(*) FROM properties WHERE is_featured = 1 AND status_flag = 1) AS featured_listings,

    -- Bookings metrics
    (SELECT COUNT(*) FROM bookings WHERE status_flag = 1) AS total_bookings,
    (SELECT COUNT(*) FROM bookings WHERE booking_status = 'confirmed' AND status_flag = 1) AS confirmed_bookings,
    (SELECT COUNT(*) FROM bookings WHERE booking_status = 'completed' AND status_flag = 1) AS completed_bookings,
    (SELECT COUNT(*) FROM bookings WHERE booking_status = 'cancelled' AND status_flag = 1) AS cancelled_bookings,

    -- Financial metrics
    (SELECT IFNULL(SUM(total_amount), 0.00) FROM bookings WHERE booking_status IN ('confirmed', 'completed') AND status_flag = 1) AS total_revenue,
    (SELECT IFNULL(SUM(service_fee), 0.00) FROM bookings WHERE booking_status IN ('confirmed', 'completed') AND status_flag = 1) AS total_platform_commission,
    (SELECT IFNULL(SUM(subtotal + cleaning_fee), 0.00) FROM bookings WHERE booking_status IN ('confirmed', 'completed') AND status_flag = 1) AS total_host_payouts,
    (SELECT IFNULL(SUM(taxes), 0.00) FROM bookings WHERE booking_status IN ('confirmed', 'completed') AND status_flag = 1) AS total_taxes_collected,

    -- Reviews metrics
    (SELECT COUNT(*) FROM reviews WHERE status_flag = 1) AS total_reviews,
    (SELECT IFNULL(ROUND(AVG(overall_rating), 2), 5.00) FROM reviews WHERE status_flag = 1) AS platform_avg_rating;
END$$
DELIMITER ;
