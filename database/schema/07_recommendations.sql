-- 用户行为记录表（用于推荐算法）
CREATE TABLE `Uni_user_behaviors` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '行为ID',
  `user_id` bigint(20) unsigned NOT NULL COMMENT '用户ID',
  `note_id` bigint(20) unsigned NOT NULL COMMENT '笔记ID',
  `behavior_type` tinyint(1) NOT NULL COMMENT '行为类型：1-浏览，2-点赞，3-收藏，4-分享，5-评论，6-搜索',
  `duration` int(11) DEFAULT NULL COMMENT '浏览时长（秒）',
  `source` varchar(50) DEFAULT NULL COMMENT '来源：推荐、搜索、关注等',
  `device_type` varchar(20) DEFAULT NULL COMMENT '设备类型：mobile、desktop、tablet',
  `ip_address` varchar(45) DEFAULT NULL COMMENT 'IP地址',
  `user_agent` text COMMENT '用户代理',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_note_id` (`note_id`),
  KEY `idx_behavior_type` (`behavior_type`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_user_behavior` (`user_id`, `behavior_type`),
  CONSTRAINT `fk_user_behaviors_user_id` FOREIGN KEY (`user_id`) REFERENCES `Uni_users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_user_behaviors_note_id` FOREIGN KEY (`note_id`) REFERENCES `Uni_notes` (`auto_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户行为记录表';

-- 推荐内容表
CREATE TABLE `Uni_recommendations` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '推荐ID',
  `user_id` bigint(20) unsigned NOT NULL COMMENT '用户ID',
  `note_id` bigint(20) unsigned NOT NULL COMMENT '笔记ID',
  `algorithm_type` varchar(50) NOT NULL COMMENT '推荐算法类型：collaborative、content_based、hot、latest',
  `score` decimal(5,4) DEFAULT NULL COMMENT '推荐分数',
  `reason` varchar(200) DEFAULT NULL COMMENT '推荐理由',
  `position` int(11) DEFAULT NULL COMMENT '推荐位置',
  `is_clicked` tinyint(1) DEFAULT 0 COMMENT '是否被点击：0-否，1-是',
  `clicked_at` timestamp NULL DEFAULT NULL COMMENT '点击时间',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `expires_at` timestamp NULL DEFAULT NULL COMMENT '过期时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_note_id` (`note_id`),
  KEY `idx_algorithm_type` (`algorithm_type`),
  KEY `idx_score` (`score`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_expires_at` (`expires_at`),
  CONSTRAINT `fk_recommendations_user_id` FOREIGN KEY (`user_id`) REFERENCES `Uni_users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_recommendations_note_id` FOREIGN KEY (`note_id`) REFERENCES `Uni_notes` (`auto_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='推荐内容表';

-- 热门内容表（缓存热门笔记）
CREATE TABLE `Uni_trending_notes` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `note_id` bigint(20) unsigned NOT NULL COMMENT '笔记ID',
  `trend_type` varchar(20) NOT NULL COMMENT '热门类型：daily、weekly、monthly',
  `score` decimal(10,4) NOT NULL COMMENT '热度分数',
  `rank_position` int(11) NOT NULL COMMENT '排名位置',
  `date` date NOT NULL COMMENT '统计日期',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_note_trend_date` (`note_id`, `trend_type`, `date`),
  KEY `idx_trend_type` (`trend_type`),
  KEY `idx_score` (`score`),
  KEY `idx_rank_position` (`rank_position`),
  KEY `idx_date` (`date`),
  CONSTRAINT `fk_trending_notes_note_id` FOREIGN KEY (`note_id`) REFERENCES `Uni_notes` (`auto_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='热门内容表';