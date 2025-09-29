# 短视频模块数据库设计（简化版）

## 概述

本文档描述了简化版短视频模块数据库设计，专注于核心功能：视频发布、播放、点赞、收藏、评论。去除了复杂的推荐算法、滤镜系统等高级功能。

## 核心表结构

### 1. 视频相关表

#### videos - 视频主表
- **功能**: 存储视频基本信息和元数据
- **关键字段**: 
  - `video_url`: 视频文件地址
  - `cover_url`: 视频封面
  - `duration`: 视频时长
  - `width/height`: 视频分辨率
  - `music_id`: 背景音乐（可选）
  - `video_type`: 视频类型（普通、教程、生活、娱乐）
  - `visibility`: 可见性（公开、私密、好友可见）
  - 统计字段：播放量、点赞数、评论数、分享数、收藏数

#### music - 音乐表
- **功能**: 管理视频背景音乐
- **特点**: 支持音乐信息、时长、文件地址等
- **简化**: 去除了复杂的音乐分类和热门标记

### 2. 互动相关表

#### video_likes - 视频点赞表
- **功能**: 管理视频点赞行为
- **特点**: 
  - 用户与视频的唯一约束，防止重复点赞
  - 简单的点赞/取消点赞功能

#### video_collects - 视频收藏表
- **功能**: 管理视频收藏行为
- **特点**: 
  - 支持收藏到指定收藏夹
  - 用户与视频的唯一约束

#### video_comments - 视频评论表
- **功能**: 管理视频评论系统
- **特点**: 
  - 支持嵌套评论（父子关系）
  - 基本的评论状态管理
  - 简化版本，去除了图片评论、时间点评论等复杂功能

## 设计特点

### 1. 简化的核心功能
- **视频发布**: 基本的视频上传和信息管理
- **视频播放**: 支持不同分辨率和格式
- **基础互动**: 点赞、收藏、评论功能
- **用户关系**: 复用现有的关注系统

### 2. 性能优化
- **冗余字段**: 在视频表中存储统计数据，减少关联查询
- **索引优化**: 针对常用查询添加合适的索引
- **简单分页**: 支持基于ID或时间的分页查询

### 3. 扩展性考虑
- **预留字段**: 为未来功能扩展预留空间
- **模块化设计**: 表结构独立，便于后续添加新功能
- **兼容性**: 与现有用户系统和标签系统兼容

## 核心查询示例

### 1. 获取视频列表（无限滚动）
```sql
-- 按时间倒序获取公开视频
SELECT v.*, u.nickname, u.avatar_url, m.name as music_name
FROM videos v 
LEFT JOIN users u ON v.user_id = u.id 
LEFT JOIN music m ON v.music_id = m.id
WHERE v.status = 1 AND v.visibility = 'public'
ORDER BY v.created_at DESC 
LIMIT 20;

-- 游标分页（推荐）
SELECT v.*, u.nickname, u.avatar_url, m.name as music_name
FROM videos v 
LEFT JOIN users u ON v.user_id = u.id 
LEFT JOIN music m ON v.music_id = m.id
WHERE v.status = 1 AND v.visibility = 'public' AND v.id < ?
ORDER BY v.id DESC 
LIMIT 20;
```

### 2. 获取用户互动状态
```sql
-- 检查用户是否点赞/收藏视频
SELECT 
  (SELECT COUNT(*) FROM video_likes WHERE user_id = ? AND video_id = ?) as is_liked,
  (SELECT COUNT(*) FROM video_collects WHERE user_id = ? AND video_id = ?) as is_collected;
```

### 3. 获取视频评论
```sql
-- 获取视频的一级评论
SELECT vc.*, u.nickname, u.avatar_url
FROM video_comments vc
LEFT JOIN users u ON vc.user_id = u.id
WHERE vc.video_id = ? AND vc.parent_id IS NULL AND vc.status = 1
ORDER BY vc.created_at DESC
LIMIT 20;

-- 获取评论的回复
SELECT vc.*, u.nickname, u.avatar_url, ru.nickname as reply_to_nickname
FROM video_comments vc
LEFT JOIN users u ON vc.user_id = u.id
LEFT JOIN users ru ON vc.reply_to_user_id = ru.id
WHERE vc.parent_id = ? AND vc.status = 1
ORDER BY vc.created_at ASC;
```

## 性能优化建议

### 1. 索引策略
```sql
-- 视频表关键索引
KEY `idx_status_visibility_created` (`status`, `visibility`, `created_at`)
KEY `idx_user_status_created` (`user_id`, `status`, `created_at`)

-- 互动表索引
KEY `idx_video_created` (`video_id`, `created_at`)
KEY `idx_user_created` (`user_id`, `created_at`)
```

### 2. 缓存策略
- **热门视频**: 缓存播放量高的视频列表
- **用户状态**: 缓存用户的点赞、收藏状态
- **评论数据**: 缓存热门评论

### 3. 数据库优化
- **读写分离**: 写操作用主库，读操作用从库
- **分表策略**: 大数据量时可按时间或用户ID分表
- **定期清理**: 清理已删除的数据和过期缓存

## 部署和使用

### 1. 初始化数据库
```bash
# 创建数据库和表
mysql -u root -p < init.sql
```

### 2. 验证表结构
```sql
USE unipluse;
SHOW TABLES LIKE '%video%';
DESCRIBE Uni_videos;
```

### 3. 基本测试
```sql
-- 插入测试视频
INSERT INTO Uni_videos (user_id, title, video_url, cover_url, duration) 
VALUES (1, '测试视频', '/videos/test.mp4', '/images/test.jpg', 60);

-- 测试点赞功能
INSERT INTO Uni_video_likes (user_id, video_id) VALUES (1, 1);

-- 测试评论功能
INSERT INTO Uni_video_comments (video_id, user_id, content) 
VALUES (1, 1, '这是一个测试评论');
```

## 文件结构

```
database/
├── schema/
│   ├── 08_videos.sql              # 视频相关表（简化版）
│   └── 09_video_interactions.sql  # 视频互动表（简化版）
├── init.sql                       # 数据库初始化脚本
└── video_module_README.md         # 本文档
```

## 后续扩展建议

如果需要添加更多功能，可以考虑：

1. **推荐系统**: 添加用户行为记录表和推荐算法
2. **滤镜功能**: 添加滤镜表和视频处理功能
3. **直播功能**: 添加直播相关表结构
4. **数据分析**: 添加播放记录表进行详细分析
5. **内容审核**: 添加审核流程和举报功能

## 注意事项

1. **数据一致性**: 确保统计字段与实际数据保持同步
2. **性能监控**: 定期监控查询性能和数据库负载
3. **备份策略**: 制定合适的数据备份和恢复策略
4. **安全考虑**: 注意用户数据隐私和内容安全审核