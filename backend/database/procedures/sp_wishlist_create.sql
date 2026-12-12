DROP PROCEDURE IF EXISTS sp_wishlist_create;
DELIMITER $$
CREATE PROCEDURE sp_wishlist_create(
  IN p_user_id     BIGINT UNSIGNED,
  IN p_name        VARCHAR(100),
  IN p_privacy     VARCHAR(20),
  IN p_created_by  BIGINT UNSIGNED
)
BEGIN
  DECLARE v_id BIGINT UNSIGNED;

  INSERT INTO wishlists (
    user_id,
    name,
    privacy,
    status_flag,
    created_by,
    updated_by,
    created_at,
    updated_at
  ) VALUES (
    p_user_id,
    p_name,
    IFNULL(p_privacy, 'private'),
    1,
    p_created_by,
    p_created_by,
    NOW(),
    NOW()
  );

  SET v_id = LAST_INSERT_ID();

  SELECT *
  FROM wishlists
  WHERE id = v_id;
END$$
DELIMITER ;
