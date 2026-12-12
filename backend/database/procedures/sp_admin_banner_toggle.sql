DROP PROCEDURE IF EXISTS sp_admin_banner_toggle;
DELIMITER $$
CREATE PROCEDURE sp_admin_banner_toggle(
  IN p_id          BIGINT UNSIGNED,
  IN p_status_flag TINYINT(1),
  IN p_updated_by  BIGINT UNSIGNED
)
BEGIN
  UPDATE homepage_banners
  SET
    status_flag = p_status_flag,
    updated_by = p_updated_by,
    updated_at = NOW()
  WHERE id = p_id;

  SELECT * FROM homepage_banners WHERE id = p_id;
END$$
DELIMITER ;
