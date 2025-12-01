-- 用于生成平台id  ’ZX1234141‘
CREATE DEFINER=`root`@`localhost` TRIGGER `generate_platform_id_before_insert` BEFORE INSERT ON `uni_users` FOR EACH ROW BEGIN
    DECLARE platform_id_exists INT DEFAULT 1;
    DECLARE new_platform_id VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

    
    WHILE platform_id_exists > 0 DO
        
        SET new_platform_id = CONCAT(
            'ZX',
            DATE_FORMAT(NOW(), '%y%m'),
            LPAD(FLOOR(RAND() * 1000000), 6, '0')
        );

        
        SELECT COUNT(*) INTO platform_id_exists
        FROM uni_users
        WHERE platform_id = new_platform_id;
    END WHILE;

    
    SET NEW.platform_id = new_platform_id;
END

CREATE DEFINER=`root`@`localhost` TRIGGER `tr_update_conversation_last_message` AFTER INSERT ON `uni_messages` FOR EACH ROW BEGIN
    UPDATE `Uni_conversations` 
    SET 
        `last_message_id` = NEW.`message_id`,
        `last_message_time` = NEW.`created_at`,
        `updated_at` = CURRENT_TIMESTAMP
    WHERE `conversation_id` = NEW.`conversation_id`;
 END

 CREATE DEFINER=`root`@`localhost` TRIGGER `tr_update_conversation_last_message` AFTER INSERT ON `uni_messages` FOR EACH ROW BEGIN
    UPDATE `Uni_conversations` 
    SET 
        `last_message_id` = NEW.`message_id`,
        `last_message_time` = NEW.`created_at`,
        `updated_at` = CURRENT_TIMESTAMP
    WHERE `conversation_id` = NEW.`conversation_id`;
 END

 CREATE DEFINER=`root`@`localhost` TRIGGER `tr_create_message_status` AFTER INSERT ON `uni_messages` FOR EACH ROW BEGIN
    -- 为发送者创建已读状态
    INSERT INTO `Uni_message_status` (`message_id`, `user_id`, `status`, `read_at`)
    VALUES (NEW.`message_id`, NEW.`sender_id`, 1, NEW.`created_at`);
    
    -- 为接收者创建未读状态
    INSERT INTO `Uni_message_status` (`message_id`, `user_id`, `status`)
    VALUES (NEW.`message_id`, NEW.`receiver_id`, 0);
 END

 CREATE DEFINER=`root`@`localhost` TRIGGER `tr_collect_note_notification` AFTER INSERT ON `uni_collects` FOR EACH ROW BEGIN
    DECLARE note_author_id BIGINT UNSIGNED;
    DECLARE note_title VARCHAR(500);
    
    -- 获取笔记作者ID和标题
    SELECT user_id, title INTO note_author_id, note_title
    FROM Uni_notes 
    WHERE note_id = NEW.note_id;
    
    -- 如果不是自己收藏自己的笔记，则创建通知
    IF note_author_id != NEW.user_id THEN
        INSERT INTO Uni_notifications (
            recipient_id, actor_id, type, target_id, target_type, 
            title, content
        ) VALUES (
            note_author_id, NEW.user_id, 'COLLECT_NOTE', NEW.note_id, 'NOTE',
            '有人收藏了你的笔记', 
            CONCAT('你的笔记《', SUBSTRING(note_title, 1, 30), '》被收藏了')
        );
        
        -- 更新通知统计
        INSERT INTO Uni_notification_stats (user_id, unread_count) 
        VALUES (note_author_id, 1)
        ON DUPLICATE KEY UPDATE unread_count = unread_count + 1;
     END IF;
 END

 CREATE DEFINER=`root`@`localhost` TRIGGER `tr_comment_note_notification` AFTER INSERT ON `uni_comments` FOR EACH ROW BEGIN
    DECLARE note_author_id BIGINT UNSIGNED;
    DECLARE note_title VARCHAR(500);
    
    -- 获取笔记作者ID和标题
    SELECT user_id, title INTO note_author_id, note_title
    FROM Uni_notes 
    WHERE note_id = NEW.note_id;
    
    -- 如果不是自己评论自己的笔记，则创建通知
    IF note_author_id != NEW.user_id THEN
        INSERT INTO Uni_notifications (
            recipient_id, actor_id, type, target_id, target_type, 
            title, content
        ) VALUES (
            note_author_id, NEW.user_id, 'COMMENT_NOTE', NEW.note_id, 'NOTE',
            '有人评论了你的笔记', 
            CONCAT('你的笔记《', SUBSTRING(note_title, 1, 30), '》收到了新评论')
        );
        
        -- 更新通知统计
        INSERT INTO Uni_notification_stats (user_id, unread_count) 
        VALUES (note_author_id, 1)
        ON DUPLICATE KEY UPDATE unread_count = unread_count + 1;
     END IF;
 END

 CREATE DEFINER=`root`@`localhost` TRIGGER `tr_notification_read_update` AFTER UPDATE ON `uni_notifications` FOR EACH ROW BEGIN
    -- 如果通知状态从未读变为已读
    IF OLD.is_read = 0 AND NEW.is_read = 1 THEN
        UPDATE Uni_notification_stats 
        SET unread_count = GREATEST(unread_count - 1, 0),
            last_read_at = NEW.read_at
        WHERE user_id = NEW.recipient_id;
     END IF;
    
    -- 如果通知状态从已读变为未读
    IF OLD.is_read = 1 AND NEW.is_read = 0 THEN
        INSERT INTO Uni_notification_stats (user_id, unread_count) 
        VALUES (NEW.recipient_id, 1)
        ON DUPLICATE KEY UPDATE unread_count = unread_count + 1;
     END IF;
 END

 CREATE DEFINER=`root`@`localhost` TRIGGER `tr_notification_delete_update` AFTER DELETE ON `uni_notifications` FOR EACH ROW BEGIN
    -- 如果删除的是未读通知，减少未读数量
    IF OLD.is_read = 0 THEN
        UPDATE Uni_notification_stats 
        SET unread_count = GREATEST(unread_count - 1, 0)
        WHERE user_id = OLD.recipient_id;
     END IF;
 END

 CREATE DEFINER=`root`@`localhost` TRIGGER `tr_follow_user_notification` AFTER INSERT ON `uni_follows` FOR EACH ROW BEGIN
    INSERT INTO Uni_notifications (
        recipient_id, actor_id, type, target_id, target_type, 
        title, content
    ) VALUES (
        NEW.following_id, NEW.follower_id, 'FOLLOW_USER', NEW.following_id, 'USER',
        '有新的关注者', 
        '有人关注了你'
    );
    
    -- 更新通知统计
    INSERT INTO Uni_notification_stats (user_id, unread_count) 
    VALUES (NEW.following_id, 1)
    ON DUPLICATE KEY UPDATE unread_count = unread_count + 1;
 END

 CREATE DEFINER=`root`@`localhost` TRIGGER `tr_like_note_notification` AFTER INSERT ON `uni_likes` FOR EACH ROW BEGIN
    DECLARE note_author_id BIGINT UNSIGNED;
    DECLARE note_title VARCHAR(500);
    
    -- 获取笔记作者ID和标题
    SELECT user_id, title INTO note_author_id, note_title
    FROM Uni_notes 
    WHERE note_id = NEW.target_id AND NEW.target_type = 1;
    
    -- 如果不是自己点赞自己的笔记，则创建通知
    IF note_author_id != NEW.user_id THEN
        INSERT INTO Uni_notifications (
            recipient_id, actor_id, type, target_id, target_type, 
            title, content
        ) VALUES (
            note_author_id, NEW.user_id, 'LIKE_NOTE', NEW.target_id, 'NOTE',
            '有人点赞了你的笔记', 
            CONCAT('你的笔记《', SUBSTRING(note_title, 1, 30), '》收到了新的点赞')
        );
        
        -- 更新通知统计
        INSERT INTO Uni_notification_stats (user_id, unread_count) 
        VALUES (note_author_id, 1)
        ON DUPLICATE KEY UPDATE unread_count = unread_count + 1;
     END IF;
 END