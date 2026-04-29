-- 用户表（支持账号注册和密码登录）
CREATE TABLE `Uni_users` (
  `user_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` varchar(50) NOT NULL COMMENT '用户名（登录账号）',
  `platform_id` varchar(20) NOT NULL COMMENT '平台ID（知校ID，自动生成的唯一标识符）',
  `password_hash` varchar(255) NOT NULL COMMENT '密码哈希值（bcrypt加密）',
  `nickname` varchar(100) NOT NULL DEFAULT '' COMMENT '昵称（显示名称，默认为空字符串）',
  `avatar` varchar(500) DEFAULT NULL COMMENT '头像URL',
  `bio` text COMMENT '个人简介',
  `gender` tinyint(1) DEFAULT 0 COMMENT '性别：0-未知，1-男，2-女',
  `birthday` date DEFAULT NULL COMMENT '生日',
  `location` varchar(100) DEFAULT NULL COMMENT '所在地',
  `website` varchar(200) DEFAULT NULL COMMENT '个人网站',
  `followers_count` int(11) DEFAULT 0 COMMENT '粉丝数',
  `following_count` int(11) DEFAULT 0 COMMENT '关注数',
  `notes_count` int(11) DEFAULT 0 COMMENT '笔记数',
  `likes_received_count` int(11) DEFAULT 0 COMMENT '获赞数',
  `login_failed_count` int(11) DEFAULT 0 COMMENT '登录失败次数',
  `role` enum('creator', 'admin') DEFAULT 'creator' COMMENT '用户角色：creator-创作者，admin-管理员',
  `status` tinyint(1) DEFAULT 1 COMMENT '状态：0-禁用，1-正常，2-待验证',
  `last_login_at` timestamp NULL DEFAULT NULL COMMENT '最后登录时间',
  `last_login_ip` varchar(45) DEFAULT NULL COMMENT '最后登录IP',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uk_username` (`username`),
  UNIQUE KEY `uk_platform_id` (`platform_id`),
  KEY `idx_role` (`role`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';

-- 创建触发器：自动生成平台ID
DELIMITER $$
CREATE TRIGGER `generate_platform_id_before_insert` 
BEFORE INSERT ON `Uni_users` 
FOR EACH ROW 
BEGIN
    DECLARE platform_id_exists INT DEFAULT 1;
    DECLARE new_platform_id VARCHAR(20);
    
    -- 自动生成平台ID（不依赖用户输入）
    WHILE platform_id_exists > 0 DO
        -- 生成格式：ZX + 年月(4位) + 6位随机数字
        SET new_platform_id = CONCAT(
            'ZX', 
            DATE_FORMAT(NOW(), '%y%m'), 
            LPAD(FLOOR(RAND() * 1000000), 6, '0')
        );
        
        -- 检查是否已存在
        SELECT COUNT(*) INTO platform_id_exists 
        FROM Uni_users 
        WHERE platform_id = new_platform_id;
    END WHILE;
    
    -- 设置生成的平台ID
    SET NEW.platform_id = new_platform_id;
END$$
DELIMITER ;