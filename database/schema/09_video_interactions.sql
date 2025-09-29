-- 视频点赞表
CREATE TABLE `Uni_video_likes` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '点赞ID',
  `user_id` bigint(20) unsigned NOT NULL COMMENT '用户ID',
  `video_id` bigint(20) unsigned NOT NULL COMMENT '视频ID',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_video` (`user_id`, `video_id`),
  KEY `idx_video_id` (`video_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_video_likes_user_id` FOREIGN KEY (`user_id`) REFERENCES `Uni_users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_video_likes_video_id` FOREIGN KEY (`video_id`) REFERENCES `Uni_videos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='视频点赞表';

-- 视频收藏表
CREATE TABLE `Uni_video_collects` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '收藏ID',
  `user_id` bigint(20) unsigned NOT NULL COMMENT '用户ID',
  `video_id` bigint(20) unsigned NOT NULL COMMENT '视频ID',
  `collection_id` bigint(20) unsigned DEFAULT NULL COMMENT '收藏夹ID',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_video` (`user_id`, `video_id`),
  KEY `idx_video_id` (`video_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_collection_id` (`collection_id`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_video_collects_user_id` FOREIGN KEY (`user_id`) REFERENCES `Uni_users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_video_collects_video_id` FOREIGN KEY (`video_id`) REFERENCES `Uni_videos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_video_collects_collection_id` FOREIGN KEY (`collection_id`) REFERENCES `Uni_collections` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='视频收藏表';

-- 视频评论表
CREATE TABLE `Uni_video_comments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '评论ID',
  `video_id` bigint(20) unsigned NOT NULL COMMENT '视频ID',
  `user_id` bigint(20) unsigned NOT NULL COMMENT '评论用户ID',
  `parent_id` bigint(20) unsigned DEFAULT NULL COMMENT '父评论ID（一级评论为NULL）',
  `reply_to_user_id` bigint(20) unsigned DEFAULT NULL COMMENT '回复的用户ID',
  `content` text NOT NULL COMMENT '评论内容',
  `likes_count` int(11) DEFAULT 0 COMMENT '点赞数',
  `replies_count` int(11) DEFAULT 0 COMMENT '回复数',
  `status` tinyint(1) DEFAULT 1 COMMENT '状态：0-已删除，1-正常，2-审核中',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_video_id` (`video_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_parent_id` (`parent_id`),
  KEY `idx_reply_to_user_id` (`reply_to_user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_video_comments_video_id` FOREIGN KEY (`video_id`) REFERENCES `Uni_videos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_video_comments_user_id` FOREIGN KEY (`user_id`) REFERENCES `Uni_users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_video_comments_parent_id` FOREIGN KEY (`parent_id`) REFERENCES `Uni_video_comments` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_video_comments_reply_to_user_id` FOREIGN KEY (`reply_to_user_id`) REFERENCES `Uni_users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='视频评论表';