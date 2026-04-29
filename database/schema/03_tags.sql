-- 标签表
CREATE TABLE `Uni_tags` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '标签ID',
  `name` varchar(50) NOT NULL COMMENT '标签名称',
  `description` text COMMENT '标签描述',
  `icon` varchar(100) DEFAULT NULL COMMENT '标签图标',
  `usage_count` int(11) DEFAULT 0 COMMENT '使用次数',
  `is_hot` tinyint(1) DEFAULT 0 COMMENT '是否热门标签：0-否，1-是',
  `sort_order` int(11) DEFAULT 0 COMMENT '排序权重',
  `status` tinyint(1) DEFAULT 1 COMMENT '状态：0-禁用，1-正常',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_name` (`name`),
  KEY `idx_status` (`status`),
  KEY `idx_is_hot` (`is_hot`),
  KEY `idx_usage_count` (`usage_count`),
  KEY `idx_sort_order` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='标签表';

-- 笔记标签关联表
CREATE TABLE `Uni_note_tags` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '关联ID',
  `note_id` bigint(20) unsigned NOT NULL COMMENT '笔记ID',
  `tag_id` bigint(20) unsigned NOT NULL COMMENT '标签ID',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_note_tag` (`note_id`, `tag_id`),
  KEY `idx_note_id` (`note_id`),
  KEY `idx_tag_id` (`tag_id`),
  CONSTRAINT `fk_note_tags_note_id` FOREIGN KEY (`note_id`) REFERENCES `Uni_notes` (`auto_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_note_tags_tag_id` FOREIGN KEY (`tag_id`) REFERENCES `Uni_tags` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='笔记标签关联表';