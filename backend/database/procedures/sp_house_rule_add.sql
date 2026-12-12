DROP PROCEDURE IF EXISTS sp_house_rule_add;
DELIMITER $$
CREATE PROCEDURE sp_house_rule_add(
  IN p_property_id BIGINT UNSIGNED,
  IN p_rule_text   VARCHAR(500),
  IN p_created_by  BIGINT UNSIGNED
)
BEGIN
  DECLARE v_new_rule_id BIGINT UNSIGNED;

  INSERT INTO house_rules (
    property_id,
    rule_text,
    status_flag,
    created_by,
    updated_by,
    created_at,
    updated_at
  ) VALUES (
    p_property_id,
    p_rule_text,
    1,
    p_created_by,
    p_created_by,
    NOW(),
    NOW()
  );

  SET v_new_rule_id = LAST_INSERT_ID();

  SELECT
    id,
    property_id,
    rule_text,
    status_flag,
    created_at,
    updated_at
  FROM house_rules
  WHERE id = v_new_rule_id;
END$$
DELIMITER ;
