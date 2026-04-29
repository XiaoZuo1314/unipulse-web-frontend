-- 笔记审核表
CREATE TABLE `Uni_note_reviews` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '审核记录ID',
  `note_id` bigint(20) unsigned NOT NULL COMMENT '笔记ID',
  `reviewer_id` bigint(20) unsigned NOT NULL COMMENT '审核员ID（管理员）',
  `review_status` enum('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending' COMMENT '审核状态：pending-待审核，approved-通过，rejected-拒绝',
  `review_reason` text DEFAULT NULL COMMENT '审核理由/拒绝原因',
  `review_notes` text DEFAULT NULL COMMENT '审核备注',
  `auto_review` tinyint(1) DEFAULT 0 COMMENT '是否自动审核：0-人工审核，1-自动审核',
  `review_score` int(11) DEFAULT NULL COMMENT '审核评分（1-100，可用于质量评估）',
  `sensitive_words` json DEFAULT NULL COMMENT '检测到的敏感词列表',
  `review_tags` json DEFAULT NULL COMMENT '审核标签（如：广告、色情、暴力等）',
  `previous_status` enum('pending', 'approved', 'rejected') DEFAULT NULL COMMENT '上次审核状态（用于状态变更追踪）',
  `review_duration` int(11) DEFAULT NULL COMMENT '审核耗时（秒）',
  `ip_address` varchar(45) DEFAULT NULL COMMENT '审核操作IP地址',
  `user_agent` text DEFAULT NULL COMMENT '审核操作用户代理',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '审核创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '审核更新时间',
  `reviewed_at` timestamp NULL DEFAULT NULL COMMENT '审核完成时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_note_review` (`note_id`, `reviewer_id`, `created_at`),
  KEY `idx_note_id` (`note_id`),
  KEY `idx_reviewer_id` (`reviewer_id`),
  KEY `idx_review_status` (`review_status`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_reviewed_at` (`reviewed_at`),
  KEY `idx_auto_review` (`auto_review`),
  KEY `idx_review_score` (`review_score`),
  CONSTRAINT `fk_note_reviews_note_id` FOREIGN KEY (`note_id`) REFERENCES `Uni_notes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_note_reviews_reviewer_id` FOREIGN KEY (`reviewer_id`) REFERENCES `Uni_users` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='笔记审核表';

-- 审核统计表（用于审核员工作量统计）
CREATE TABLE `Uni_review_stats` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '统计记录ID',
  `reviewer_id` bigint(20) unsigned NOT NULL COMMENT '审核员ID',
  `review_date` date NOT NULL COMMENT '审核日期',
  `total_reviews` int(11) DEFAULT 0 COMMENT '总审核数量',
  `approved_count` int(11) DEFAULT 0 COMMENT '通过数量',
  `rejected_count` int(11) DEFAULT 0 COMMENT '拒绝数量',
  `pending_count` int(11) DEFAULT 0 COMMENT '待审核数量',
  `avg_review_time` decimal(10,2) DEFAULT NULL COMMENT '平均审核时间（秒）',
  `avg_review_score` decimal(5,2) DEFAULT NULL COMMENT '平均审核评分',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_reviewer_date` (`reviewer_id`, `review_date`),
  KEY `idx_reviewer_id` (`reviewer_id`),
  KEY `idx_review_date` (`review_date`),
  CONSTRAINT `fk_review_stats_reviewer_id` FOREIGN KEY (`reviewer_id`) REFERENCES `Uni_users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审核统计表';

-- 审核规则表（用于配置审核规则）
CREATE TABLE `Uni_review_rules` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '规则ID',
  `rule_name` varchar(100) NOT NULL COMMENT '规则名称',
  `rule_type` enum('keyword', 'length', 'image', 'link', 'custom') NOT NULL COMMENT '规则类型',
  `rule_config` json NOT NULL COMMENT '规则配置（JSON格式）',
  `action` enum('flag', 'auto_reject', 'auto_approve') NOT NULL DEFAULT 'flag' COMMENT '触发动作',
  `priority` int(11) DEFAULT 0 COMMENT '规则优先级（数字越大优先级越高）',
  `is_active` tinyint(1) DEFAULT 1 COMMENT '是否启用：0-禁用，1-启用',
  `description` text DEFAULT NULL COMMENT '规则描述',
  `created_by` bigint(20) unsigned NOT NULL COMMENT '创建者ID',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_rule_type` (`rule_type`),
  KEY `idx_is_active` (`is_active`),
  KEY `idx_priority` (`priority`),
  KEY `idx_created_by` (`created_by`),
  CONSTRAINT `fk_review_rules_created_by` FOREIGN KEY (`created_by`) REFERENCES `Uni_users` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审核规则表';