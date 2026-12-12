DROP PROCEDURE IF EXISTS sp_admin_settings_get;
DELIMITER $$
CREATE PROCEDURE sp_admin_settings_get(
  IN p_group VARCHAR(50)
)
BEGIN
  SELECT
    id,
    setting_key,
    setting_value,
    setting_group,
    status_flag,
    updated_at
  FROM site_settings
  WHERE status_flag = 1
    AND (p_group IS NULL OR p_group = '' OR setting_group = p_group)
  ORDER BY setting_group ASC, setting_key ASC;
END$$
DELIMITER ;
