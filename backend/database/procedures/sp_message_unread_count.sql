DROP PROCEDURE IF EXISTS sp_message_unread_count;
DELIMITER $$
CREATE PROCEDURE sp_message_unread_count(
  IN p_user_id BIGINT UNSIGNED
)
BEGIN
  SELECT COUNT(m.id) AS unread_count
  FROM messages m
  INNER JOIN conversations c ON m.conversation_id = c.id
  WHERE (c.guest_id = p_user_id OR c.host_id = p_user_id)
    AND m.sender_id != p_user_id
    AND m.is_read = 0
    AND m.status_flag = 1
    AND c.status_flag = 1;
END$$
DELIMITER ;
