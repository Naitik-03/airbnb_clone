DROP PROCEDURE IF EXISTS sp_admin_settings_update;
DELIMITER $$
CREATE PROCEDURE sp_admin_settings_update(
  IN p_key        VARCHAR(100),
  IN p_value      TEXT,
  IN p_updated_by BIGINT UNSIGNED
)
BEGIN
  UPDATE site_settings
  SET setting_value = p_value,
      updated_by = p_updated_by,
      updated_at = NOW()
  WHERE setting_key = p_key;

  SELECT * FROM site_settings WHERE setting_key = p_key;
END$$
DELIMITER ;
