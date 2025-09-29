# 笔记审核系统文档

## 系统概述

笔记审核系统是一个完整的内容审核解决方案，支持管理员对用户发布的笔记内容进行审核管理。系统提供自动审核和人工审核两种模式，确保平台内容质量和合规性。

## 核心功能

### 1. 审核状态管理
- **pending**: 待审核（默认状态）
- **approved**: 审核通过
- **rejected**: 审核拒绝
- **flagged**: 标记为问题内容

### 2. 审核模式
- **自动审核**: 基于预设规则自动处理
- **人工审核**: 管理员手动审核
- **混合审核**: 自动+人工相结合

### 3. 审核规则引擎
- **关键词检测**: 敏感词汇过滤
- **内容长度检查**: 字数限制验证
- **外链检测**: 可疑链接识别
- **图片审核**: 图片内容检测
- **自定义规则**: 灵活的规则配置

## 数据库设计

### 核心表结构

#### 1. 笔记表 (Uni_notes) - 新增字段
```sql
-- 审核相关字段
review_status ENUM('pending','approved','rejected','flagged') DEFAULT 'pending' COMMENT '审核状态',
review_reason VARCHAR(500) DEFAULT NULL COMMENT '审核原因',
reviewed_by INT(11) DEFAULT NULL COMMENT '审核员ID',
reviewed_at TIMESTAMP NULL DEFAULT NULL COMMENT '审核时间',
auto_review_score DECIMAL(5,2) DEFAULT NULL COMMENT '自动审核评分',
sensitive_content TINYINT(1) DEFAULT 0 COMMENT '是否包含敏感内容'
```

#### 2. 审核记录表 (Uni_note_reviews)
```sql
CREATE TABLE `Uni_note_reviews` (
    `id` INT(11) NOT NULL AUTO_INCREMENT COMMENT '审核记录ID',
    `note_id` INT(11) NOT NULL COMMENT '笔记ID',
    `reviewer_id` INT(11) DEFAULT NULL COMMENT '审核员ID',
    `review_status` ENUM('pending','approved','rejected','flagged') NOT NULL DEFAULT 'pending',
    `review_reason` VARCHAR(500) DEFAULT NULL COMMENT '审核原因',
    `review_notes` TEXT DEFAULT NULL COMMENT '审核备注',
    `auto_review` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否自动审核',
    `review_score` DECIMAL(5,2) DEFAULT NULL COMMENT '审核评分',
    `sensitive_words` JSON DEFAULT NULL COMMENT '检测到的敏感词',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `reviewed_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`)
);
```

#### 3. 审核规则表 (Uni_review_rules)
```sql
CREATE TABLE `Uni_review_rules` (
    `id` INT(11) NOT NULL AUTO_INCREMENT COMMENT '规则ID',
    `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称',
    `rule_type` ENUM('keyword','length','link','image','custom') NOT NULL,
    `rule_config` JSON NOT NULL COMMENT '规则配置',
    `action` ENUM('flag','auto_approve','auto_reject','manual_review') NOT NULL DEFAULT 'flag',
    `priority` INT(11) NOT NULL DEFAULT 50 COMMENT '优先级',
    `is_active` TINYINT(1) NOT NULL DEFAULT 1,
    `description` TEXT DEFAULT NULL,
    `created_by` INT(11) NOT NULL,
    PRIMARY KEY (`id`)
);
```

#### 4. 审核统计表 (Uni_review_stats)
```sql
CREATE TABLE `Uni_review_stats` (
    `id` INT(11) NOT NULL AUTO_INCREMENT,
    `reviewer_id` INT(11) NOT NULL COMMENT '审核员ID',
    `review_date` DATE NOT NULL COMMENT '统计日期',
    `total_reviews` INT(11) NOT NULL DEFAULT 0,
    `approved_count` INT(11) NOT NULL DEFAULT 0,
    `rejected_count` INT(11) NOT NULL DEFAULT 0,
    `pending_count` INT(11) NOT NULL DEFAULT 0,
    `avg_review_time` DECIMAL(8,2) DEFAULT NULL,
    `avg_review_score` DECIMAL(5,2) DEFAULT NULL,
    PRIMARY KEY (`id`)
);
```

## API 设计建议

### 1. 审核管理接口

#### 获取待审核笔记列表
```http
GET /api/admin/reviews/pending
```

#### 审核笔记
```http
POST /api/admin/reviews/{noteId}/review
Content-Type: application/json

{
    "status": "approved|rejected|flagged",
    "reason": "审核原因",
    "notes": "审核备注"
}
```

#### 批量审核
```http
POST /api/admin/reviews/batch
Content-Type: application/json

{
    "noteIds": [1, 2, 3],
    "status": "approved",
    "reason": "批量通过"
}
```

### 2. 审核规则管理

#### 获取审核规则
```http
GET /api/admin/review-rules
```

#### 创建审核规则
```http
POST /api/admin/review-rules
Content-Type: application/json

{
    "ruleName": "敏感词检测",
    "ruleType": "keyword",
    "ruleConfig": {
        "keywords": ["广告", "推广"],
        "matchType": "contains"
    },
    "action": "flag",
    "priority": 100,
    "description": "检测敏感词汇"
}
```

### 3. 审核统计接口

#### 获取审核统计
```http
GET /api/admin/review-stats?startDate=2024-01-01&endDate=2024-01-31
```

## 常用 SQL 查询

### 1. 审核相关查询

#### 获取待审核笔记
```sql
SELECT n.*, u.username 
FROM Uni_notes n 
LEFT JOIN Uni_users u ON n.user_id = u.id 
WHERE n.review_status = 'pending' 
ORDER BY n.created_at ASC;
```

#### 获取审核员工作量统计
```sql
SELECT 
    u.username,
    COUNT(nr.id) as total_reviews,
    SUM(CASE WHEN nr.review_status = 'approved' THEN 1 ELSE 0 END) as approved_count,
    SUM(CASE WHEN nr.review_status = 'rejected' THEN 1 ELSE 0 END) as rejected_count,
    AVG(nr.review_score) as avg_score
FROM Uni_note_reviews nr
LEFT JOIN Uni_users u ON nr.reviewer_id = u.id
WHERE DATE(nr.reviewed_at) = CURDATE()
GROUP BY nr.reviewer_id, u.username;
```

#### 获取敏感内容统计
```sql
SELECT 
    DATE(created_at) as review_date,
    COUNT(*) as total_flagged,
    COUNT(CASE WHEN auto_review = 1 THEN 1 END) as auto_flagged,
    COUNT(CASE WHEN auto_review = 0 THEN 1 END) as manual_flagged
FROM Uni_note_reviews 
WHERE review_status = 'flagged'
GROUP BY DATE(created_at)
ORDER BY review_date DESC;
```

### 2. 审核规则查询

#### 获取活跃的审核规则
```sql
SELECT * FROM Uni_review_rules 
WHERE is_active = 1 
ORDER BY priority DESC, created_at ASC;
```

#### 按类型获取规则
```sql
SELECT * FROM Uni_review_rules 
WHERE rule_type = 'keyword' AND is_active = 1;
```

## 安全配置

### 1. 权限控制
- 只有具有审核权限的管理员才能进行审核操作
- 审核员不能审核自己发布的内容
- 超级管理员可以审核所有内容

### 2. 审核日志
- 记录所有审核操作的详细日志
- 包括审核时间、审核员、审核结果、审核原因
- 支持审核历史追溯

### 3. 自动审核安全
- 设置自动审核的置信度阈值
- 对于低置信度的结果转为人工审核
- 定期更新审核规则和敏感词库

## 前端集成建议

### 1. 管理后台功能
- **审核工作台**: 显示待审核内容列表
- **审核详情页**: 显示笔记内容和审核选项
- **规则管理**: 配置和管理审核规则
- **统计报表**: 显示审核数据统计

### 2. 用户端功能
- **审核状态显示**: 在用户发布的内容上显示审核状态
- **审核结果通知**: 通过消息或邮件通知用户审核结果
- **申诉功能**: 允许用户对审核结果进行申诉

### 3. 实时更新
- 使用 WebSocket 实现审核状态的实时更新
- 支持审核员之间的协作和沟通

## 部署和维护

### 1. 数据库迁移
```bash
# 执行迁移脚本
mysql -u username -p database_name < migrations/add_note_review_system.sql
```

### 2. 性能优化
- 为审核相关字段添加适当的索引
- 定期清理过期的审核记录
- 使用缓存提高审核规则查询性能

### 3. 监控和告警
- 监控待审核内容的数量
- 设置审核积压告警
- 监控自动审核的准确率

## 扩展功能

### 1. AI 审核集成
- 集成第三方 AI 审核服务
- 支持图片、视频内容的智能审核
- 自然语言处理和情感分析

### 2. 用户信誉系统
- 基于用户历史行为建立信誉评分
- 高信誉用户可享受快速审核通道
- 低信誉用户需要更严格的审核

### 3. 审核工作流
- 支持多级审核流程
- 复杂内容可以分配给专业审核员
- 审核结果的二次确认机制

---

**注意**: 本文档描述的是笔记审核系统的完整设计，实际实施时可以根据业务需求进行适当调整和简化。