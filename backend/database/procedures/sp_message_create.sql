DROP PROCEDURE IF EXISTS sp_message_create;
DELIMITER $$
CREATE PROCEDURE sp_message_create(
  IN p_conversation_id BIGINT UNSIGNED,
  IN p_sender_id       BIGINT UNSIGNED,
  IN p_message_text    TEXT,
  IN p_message_type    VARCHAR(30),
  IN p_created_by      BIGINT UNSIGNED
)
BEGIN
  DECLARE v_msg_id BIGINT UNSIGNED;

  INSERT INTO messages (
    conversation_id,
    sender_id,
    message_text,
    message_type,
    is_read,
    status_flag,
    created_by,
    updated_by,
    created_at,
    updated_at
  ) VALUES (
    p_conversation_id,
    p_sender_id,
    p_message_text,
    IFNULL(p_message_type, 'text'),
    0,
    1,
    p_created_by,
    p_created_by,
    NOW(),
    NOW()
  );

  SET v_msg_id = LAST_INSERT_ID();

  -- Update conversation last_message summary
  UPDATE conversations
  SET last_message_text = LEFT(p_message_text, 500),
      last_message_at = NOW(),
      updated_at = NOW()
  WHERE id = p_conversation_id;

  SELECT
    m.*,
    u.first_name AS sender_first_name,
    u.last_name AS sender_last_name,
    u.avatar_url AS sender_avatar_url
  FROM messages m
  INNER JOIN users u ON m.sender_id = u.id
  WHERE m.id = v_msg_id;
END$$
DELIMITER ;
