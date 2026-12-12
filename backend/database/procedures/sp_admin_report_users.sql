DROP PROCEDURE IF EXISTS sp_admin_report_users;
DELIMITER $$
CREATE PROCEDURE sp_admin_report_users(
  IN p_year INT
)
BEGIN
  DECLARE v_year INT;
  SET v_year = IFNULL(p_year, YEAR(CURRENT_DATE()));

  WITH RECURSIVE months AS (
    SELECT 1 AS month_num
    UNION ALL
    SELECT month_num + 1 FROM months WHERE month_num < 12
  )
  SELECT
    m.month_num,
    DATE_FORMAT(STR_TO_DATE(CONCAT(v_year, '-', LPAD(m.month_num, 2, '00'), '-01'), '%Y-%m-%d'), '%b') AS month_name,
    COUNT(CASE WHEN u.role = 'guest' THEN u.id END) AS guest_signups,
    COUNT(CASE WHEN u.role = 'host' OR u.is_host = 1 THEN u.id END) AS host_signups,
    COUNT(u.id) AS total_signups
  FROM months m
  LEFT JOIN users u ON u.status_flag = 1
    AND YEAR(u.created_at) = v_year
    AND MONTH(u.created_at) = m.month_num
  GROUP BY m.month_num
  ORDER BY m.month_num ASC;
END$$
DELIMITER ;
