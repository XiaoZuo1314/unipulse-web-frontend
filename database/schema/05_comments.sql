-- 评论表（简化为一级评论）
CREATE TABLE `Uni_comments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '评论ID',
  `note_id` bigint(20) unsigned NOT NULL COMMENT '笔记ID',
  `user_id` bigint(20) unsigned NOT NULL COMMENT '评论用户ID',
  `content` text NOT NULL COMMENT '评论内容',
  `images` json DEFAULT NULL COMMENT '评论图片JSON',
  `likes_count` int(11) DEFAULT 0 COMMENT '点赞数',
  `is_top` tinyint(1) DEFAULT 0 COMMENT '是否置顶：0-否，1-是',
  `is_author` tinyint(1) DEFAULT 0 COMMENT '是否作者回复：0-否，1-是',
  `status` tinyint(1) DEFAULT 1 COMMENT '状态：0-已删除，1-正常，2-审核中，3-审核失败',
  `ip_address` varchar(45) DEFAULT NULL COMMENT 'IP地址',
  `user_agent` text COMMENT '用户代理',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_note_id` (`note_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_is_top` (`is_top`),
  CONSTRAINT `fk_comments_note_id` FOREIGN KEY (`note_id`) REFERENCES `Uni_notes` (`auto_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_comments_user_id` FOREIGN KEY (`user_id`) REFERENCES `Uni_users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评论表（一级评论）';