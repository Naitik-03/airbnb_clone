DROP PROCEDURE IF EXISTS sp_conversation_create;
DELIMITER $$
CREATE PROCEDURE sp_conversation_create(
  IN p_guest_id     BIGINT UNSIGNED,
  IN p_host_id      BIGINT UNSIGNED,
  IN p_property_id  BIGINT UNSIGNED,
  IN p_booking_id   BIGINT UNSIGNED,
  IN p_created_by   BIGINT UNSIGNED
)
BEGIN
  DECLARE v_conv_id BIGINT UNSIGNED;

  -- 1. Check if conversation already exists
  SELECT id INTO v_conv_id
  FROM conversations
  WHERE guest_id = p_guest_id
    AND host_id = p_host_id
    AND (
      (p_property_id IS NULL AND property_id IS NULL)
      OR property_id = p_property_id
    )
    AND status_flag = 1
  LIMIT 1;

  -- 2. If not found, insert new conversation
  IF v_conv_id IS NULL THEN
    INSERT INTO conversations (
      property_id,
      booking_id,
      guest_id,
      host_id,
      last_message_text,
      last_message_at,
      status_flag,
      created_by,
      updated_by,
      created_at,
      updated_at
    ) VALUES (
      p_property_id,
      p_booking_id,
      p_guest_id,
      p_host_id,
      NULL,
      NOW(),
      1,
      p_created_by,
      p_created_by,
      NOW(),
      NOW()
    );

    SET v_conv_id = LAST_INSERT_ID();
  END IF;

  -- 3. Return full conversation details
  SELECT
    c.*,
    p.title AS property_title,
    (
      SELECT pi.image_url
      FROM property_images pi
      WHERE pi.property_id = p.id AND pi.status_flag = 1
      ORDER BY pi.is_cover DESC, pi.display_order ASC
      LIMIT 1
    ) AS property_cover_image,
    u_host.first_name AS host_first_name,
    u_host.last_name AS host_last_name,
    u_host.avatar_url AS host_avatar_url,
    u_guest.first_name AS guest_first_name,
    u_guest.last_name AS guest_last_name,
    u_guest.avatar_url AS guest_avatar_url
  FROM conversations c
  LEFT JOIN properties p ON c.property_id = p.id
  INNER JOIN users u_host ON c.host_id = u_host.id
  INNER JOIN users u_guest ON c.guest_id = u_guest.id
  WHERE c.id = v_conv_id;
END$$
DELIMITER ;
