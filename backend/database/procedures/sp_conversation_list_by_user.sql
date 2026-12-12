DROP PROCEDURE IF EXISTS sp_conversation_list_by_user;
DELIMITER $$
CREATE PROCEDURE sp_conversation_list_by_user(
  IN p_user_id BIGINT UNSIGNED
)
BEGIN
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
    -- Other participant
    CASE
      WHEN c.guest_id = p_user_id THEN u_host.first_name
      ELSE u_guest.first_name
    END AS other_user_first_name,
    CASE
      WHEN c.guest_id = p_user_id THEN u_host.last_name
      ELSE u_guest.last_name
    END AS other_user_last_name,
    CASE
      WHEN c.guest_id = p_user_id THEN u_host.avatar_url
      ELSE u_guest.avatar_url
    END AS other_user_avatar_url,
    CASE
      WHEN c.guest_id = p_user_id THEN u_host.role
      ELSE u_guest.role
    END AS other_user_role,
    -- Unread count for current user
    (
      SELECT COUNT(*)
      FROM messages m
      WHERE m.conversation_id = c.id
        AND m.sender_id != p_user_id
        AND m.is_read = 0
        AND m.status_flag = 1
    ) AS unread_count
  FROM conversations c
  LEFT JOIN properties p ON c.property_id = p.id
  INNER JOIN users u_host ON c.host_id = u_host.id
  INNER JOIN users u_guest ON c.guest_id = u_guest.id
  WHERE (c.guest_id = p_user_id OR c.host_id = p_user_id)
    AND c.status_flag = 1
  ORDER BY c.last_message_at DESC, c.updated_at DESC;
END$$
DELIMITER ;
