-- 笔记表（基于真实数据结构优化 + 混合ID设计）
CREATE TABLE `Uni_notes` (
  `auto_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '自增主键ID（内部使用）',
  `id` varchar(32) DEFAULT NULL COMMENT '外部平台ID（可选，如data.json中的ID）',
  `user_id` bigint(20) unsigned NOT NULL COMMENT '发布者用户ID',
  `title` varchar(500) NOT NULL COMMENT '笔记标题（display_title）',
  `content` longtext COMMENT '笔记内容',
  `summary` text COMMENT '笔记摘要/简介',
  
  -- 简化的图片存储（保留宽高信息用于瀑布流布局）
  `cover_image` varchar(800) DEFAULT NULL COMMENT '封面图片URL',
  `cover_width` int(11) DEFAULT NULL COMMENT '封面图片宽度',
  `cover_height` int(11) DEFAULT NULL COMMENT '封面图片高度',
  `images` json DEFAULT NULL COMMENT '图片列表JSON（包含宽高信息）',
  `video_url` varchar(500) DEFAULT NULL COMMENT '视频URL',
  `video_duration` int(11) DEFAULT NULL COMMENT '视频时长（秒）',
  
  -- 笔记类型和状态
  `note_type` enum('normal', 'video') DEFAULT 'normal' COMMENT '笔记类型：normal-图文，video-视频',
  `visibility` tinyint(1) DEFAULT 1 COMMENT '可见性：0-私密，1-公开，2-仅粉丝',
  `location` varchar(100) DEFAULT NULL COMMENT '发布地点',
  
  -- 统计数据
  `views_count` int(11) DEFAULT 0 COMMENT '浏览量',
  `likes_count` int(11) DEFAULT 0 COMMENT '点赞数',
  `comments_count` int(11) DEFAULT 0 COMMENT '评论数',
  `shares_count` int(11) DEFAULT 0 COMMENT '分享数',
  `collects_count` int(11) DEFAULT 0 COMMENT '收藏数',
  
  -- 管理字段
  `is_featured` tinyint(1) DEFAULT 0 COMMENT '是否精选：0-否，1-是',
  `status` tinyint(1) DEFAULT 1 COMMENT '状态：0-草稿，1-已发布，2-已删除，3-审核中，4-审核失败',
  
  -- 审核相关字段
  `review_status` enum('pending', 'approved', 'rejected', 'auto_approved') DEFAULT 'pending' COMMENT '审核状态：pending-待审核，approved-人工通过，rejected-拒绝，auto_approved-自动通过',
  `review_reason` text DEFAULT NULL COMMENT '审核拒绝原因',
  `reviewed_by` bigint(20) unsigned DEFAULT NULL COMMENT '审核员ID',
  `reviewed_at` timestamp NULL DEFAULT NULL COMMENT '审核时间',
  `auto_review_score` int(11) DEFAULT NULL COMMENT '自动审核评分（0-100）',
  `sensitive_content` tinyint(1) DEFAULT 0 COMMENT '是否包含敏感内容：0-否，1-是',
  
  -- 安全和追踪字段（基于真实数据）
  `xsec_token` varchar(100) DEFAULT NULL COMMENT '安全令牌',
  `track_id` varchar(50) DEFAULT NULL COMMENT '追踪ID',
  `ignore_flag` tinyint(1) DEFAULT 0 COMMENT '忽略标记',
  
  -- 时间字段
  `published_at` timestamp NULL DEFAULT NULL COMMENT '发布时间',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  PRIMARY KEY (`auto_id`),
  UNIQUE KEY `uk_external_id` (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_visibility` (`visibility`),
  KEY `idx_note_type` (`note_type`),
  KEY `idx_published_at` (`published_at`),
  KEY `idx_is_featured` (`is_featured`),
  KEY `idx_likes_count` (`likes_count`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_track_id` (`track_id`),
  KEY `idx_review_status` (`review_status`),
  KEY `idx_reviewed_by` (`reviewed_by`),
  KEY `idx_reviewed_at` (`reviewed_at`),
  KEY `idx_sensitive_content` (`sensitive_content`),
  KEY `idx_auto_review_score` (`auto_review_score`),
  CONSTRAINT `fk_notes_user_id` FOREIGN KEY (`user_id`) REFERENCES `Uni_users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_notes_reviewed_by` FOREIGN KEY (`reviewed_by`) REFERENCES `Uni_users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='笔记表';