-- 关注关系表
CREATE TABLE `Uni_follows` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '关注ID',
  `follower_id` bigint(20) unsigned NOT NULL COMMENT '关注者用户ID',
  `following_id` bigint(20) unsigned NOT NULL COMMENT '被关注者用户ID',
  `status` tinyint(1) DEFAULT 1 COMMENT '状态：0-已取消，1-正常关注',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_follower_following` (`follower_id`, `following_id`),
  KEY `idx_follower_id` (`follower_id`),
  KEY `idx_following_id` (`following_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_follows_follower_id` FOREIGN KEY (`follower_id`) REFERENCES `Uni_users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_follows_following_id` FOREIGN KEY (`following_id`) REFERENCES `Uni_users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='关注关系表';

-- 收藏夹表
CREATE TABLE `Uni_collections` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '收藏夹ID',
  `user_id` bigint(20) unsigned NOT NULL COMMENT '用户ID',
  `name` varchar(100) NOT NULL COMMENT '收藏夹名称',
  `description` text COMMENT '收藏夹描述',
  `cover_image` varchar(500) DEFAULT NULL COMMENT '封面图片',
  `is_public` tinyint(1) DEFAULT 1 COMMENT '是否公开：0-私密，1-公开',
  `notes_count` int(11) DEFAULT 0 COMMENT '笔记数量',
  `sort_order` int(11) DEFAULT 0 COMMENT '排序权重',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_is_public` (`is_public`),
  KEY `idx_sort_order` (`sort_order`),
  CONSTRAINT `fk_collections_user_id` FOREIGN KEY (`user_id`) REFERENCES `Uni_users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收藏夹表';