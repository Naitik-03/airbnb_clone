DROP PROCEDURE IF EXISTS sp_message_mark_read;
DELIMITER $$
CREATE PROCEDURE sp_message_mark_read(
  IN p_conversation_id BIGINT UNSIGNED,
  IN p_user_id         BIGINT UNSIGNED
)
BEGIN
  UPDATE messages
  SET is_read = 1,
      read_at = NOW(),
      updated_by = p_user_id,
      updated_at = NOW()
  WHERE conversation_id = p_conversation_id
    AND sender_id != p_user_id
    AND is_read = 0
    AND status_flag = 1;

  SELECT ROW_COUNT() AS marked_read_count;
END$$
DELIMITER ;
