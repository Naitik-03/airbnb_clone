DROP PROCEDURE IF EXISTS sp_message_list_by_conversation;
DELIMITER $$
CREATE PROCEDURE sp_message_list_by_conversation(
  IN p_conversation_id BIGINT UNSIGNED,
  IN p_limit           INT,
  IN p_offset          INT
)
BEGIN
  DECLARE v_limit  INT;
  DECLARE v_offset INT;

  SET v_limit  = IFNULL(p_limit, 50);
  SET v_offset = IFNULL(p_offset, 0);

  SELECT
    m.*,
    u.first_name AS sender_first_name,
    u.last_name AS sender_last_name,
    u.avatar_url AS sender_avatar_url
  FROM messages m
  INNER JOIN users u ON m.sender_id = u.id
  WHERE m.conversation_id = p_conversation_id
    AND m.status_flag = 1
  ORDER BY m.created_at ASC
  LIMIT v_limit OFFSET v_offset;
END$$
DELIMITER ;
