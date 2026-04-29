-- 点赞表
CREATE TABLE `Uni_likes` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '点赞ID',
  `user_id` bigint(20) unsigned NOT NULL COMMENT '用户ID',
  `target_id` bigint(20) unsigned NOT NULL COMMENT '目标ID（笔记ID或评论ID）',
  `target_type` tinyint(1) NOT NULL COMMENT '目标类型：1-笔记，2-评论',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_target` (`user_id`, `target_id`, `target_type`),
  KEY `idx_target` (`target_id`, `target_type`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_likes_user_id` FOREIGN KEY (`user_id`) REFERENCES `Uni_users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='点赞表';

-- 收藏表
CREATE TABLE `Uni_collects` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '收藏ID',
  `user_id` bigint(20) unsigned NOT NULL COMMENT '用户ID',
  `note_id` bigint(20) unsigned NOT NULL COMMENT '笔记ID',
  `collection_id` bigint(20) unsigned DEFAULT NULL COMMENT '收藏夹ID',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_note` (`user_id`, `note_id`),
  KEY `idx_note_id` (`note_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_collection_id` (`collection_id`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_collects_user_id` FOREIGN KEY (`user_id`) REFERENCES `Uni_users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_collects_note_id` FOREIGN KEY (`note_id`) REFERENCES `Uni_notes` (`auto_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收藏表';

-- 分享表
CREATE TABLE `Uni_shares` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '分享ID',
  `user_id` bigint(20) unsigned NOT NULL COMMENT '分享用户ID',
  `note_id` bigint(20) unsigned NOT NULL COMMENT '笔记ID',
  `share_type` tinyint(1) NOT NULL COMMENT '分享类型：1-复制链接，2-站内分享，3-外部平台',
  `platform` varchar(50) DEFAULT NULL COMMENT '分享平台（微信、微博等）',
  `ip_address` varchar(45) DEFAULT NULL COMMENT 'IP地址',
  `user_agent` text COMMENT '用户代理',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_note_id` (`note_id`),
  KEY `idx_share_type` (`share_type`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_shares_user_id` FOREIGN KEY (`user_id`) REFERENCES `Uni_users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_shares_note_id` FOREIGN KEY (`note_id`) REFERENCES `Uni_notes` (`auto_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='分享表';