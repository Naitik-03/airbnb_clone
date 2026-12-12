DROP PROCEDURE IF EXISTS sp_house_rules_get;
DELIMITER $$
CREATE PROCEDURE sp_house_rules_get(
  IN p_property_id BIGINT UNSIGNED
)
BEGIN
  SELECT
    id,
    property_id,
    rule_text
  FROM house_rules
  WHERE property_id = p_property_id
    AND status_flag = 1
  ORDER BY id ASC;
END$$
DELIMITER ;
