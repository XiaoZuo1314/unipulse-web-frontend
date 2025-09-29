# 笔记数据表优化文档

## 概述

基于 `data.json` 中的真实笔记数据结构，对笔记相关数据表进行了全面优化，使数据库设计更贴近实际业务需求。

## 🆔 混合ID设计

### 设计理念
采用混合ID设计方案，同时支持自动生成和外部平台兼容：

- **auto_id**: `bigint(20) unsigned` 自增主键，用于内部关联和性能优化
- **id**: `varchar(32)` 外部平台ID，保持与原始数据的兼容性

### 优势
1. **性能优化**: 数字主键提供更好的查询和索引性能
2. **数据兼容**: 保留原始平台ID，便于数据迁移和同步
3. **灵活性**: 支持新建笔记（自动生成）和导入笔记（保留原ID）
4. **扩展性**: 为未来多平台集成预留空间

### 使用场景
- **新建笔记**: 只需插入业务数据，auto_id自动生成，id可为空
- **导入笔记**: 同时指定id（外部平台ID）和业务数据
- **关联查询**: 其他表通过auto_id进行外键关联，提升性能

## 🔍 数据分析结果

### data.json 关键数据结构：
```json
{
  "note_card": {
    "display_title": "笔记标题",
    "type": "normal|video",
    "user": { /* 用户信息 */ },
    "interact_info": {
      "liked": false,
      "liked_count": "23"
    },
    "cover": {
      "width": 1200,
      "height": 1600,
      "url_pre": "预览图URL",
      "url_default": "默认图URL",
      "info_list": [
        {
          "image_scene": "WB_PRV",
          "url": "预览场景URL"
        },
        {
          "image_scene": "WB_DFT", 
          "url": "默认场景URL"
        }
      ]
    },
    "video": {
      "capa": {
        "duration": 11
      }
    }
  },
  "id": "68d30a61000000001201db4b",
  "xsec_token": "安全令牌",
  "track_id": "追踪ID"
}
```

## 📊 优化内容

### 1. 笔记主表优化 (`notes`)

#### 🔄 主要改进：
- **混合ID设计**: 采用auto_id自增主键 + id外部平台ID的混合方案
- **标题长度**: 从200字符扩展到500字符
- **封面信息**: 分离为多个字段，支持多尺寸
- **笔记类型**: 改为枚举类型 (`normal`, `video`)
- **视频信息**: 添加视频时长字段
- **安全字段**: 添加安全令牌和追踪ID

#### 🆔 ID字段设计：
```sql
`auto_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '自增主键ID',
`id` varchar(32) DEFAULT NULL COMMENT '笔记ID（与平台保持一致的字符串格式）',
PRIMARY KEY (`auto_id`),
UNIQUE KEY `uk_external_id` (`id`)
```

#### 📋 新增字段：
```sql
-- 封面信息（基于真实数据结构）
`cover_url_preview` varchar(800) -- 预览图URL（WB_PRV）
`cover_url_default` varchar(800) -- 默认图URL（WB_DFT）
`cover_width` int(11)            -- 封面图片宽度
`cover_height` int(11)           -- 封面图片高度
`cover_file_id` varchar(100)     -- 封面文件ID

-- 视频相关
`video_duration` int(11)         -- 视频时长（秒）

-- 安全和追踪字段
`xsec_token` varchar(100)        -- 安全令牌
`track_id` varchar(50)           -- 追踪ID
`ignore_flag` tinyint(1)         -- 忽略标记
```

### 2. 简化图片存储设计

#### 🎯 设计理念：
采用简化的图片存储方案，直接在 `notes` 表中存储图片信息，避免复杂的关联查询。

#### 📋 图片字段说明：
```sql
-- 简化的图片存储（保留宽高信息用于瀑布流布局）
`cover_image` varchar(800) DEFAULT NULL COMMENT '封面图片URL',
`cover_width` int(11) DEFAULT NULL COMMENT '封面图片宽度',
`cover_height` int(11) DEFAULT NULL COMMENT '封面图片高度',
`images` json DEFAULT NULL COMMENT '图片列表JSON（包含宽高信息）',
```

#### 💡 存储方案：
- **封面图片**: 使用 `cover_image` 字段存储封面图片URL，`cover_width`/`cover_height` 存储尺寸
- **多图片**: 使用 `images` JSON字段存储图片信息数组（包含URL和尺寸）
- **瀑布流支持**: 保留图片宽高信息，支持前端瀑布流布局组件的尺寸计算
- **简化优势**: 
  - 减少表关联，提升查询性能
  - 简化数据结构，降低维护成本
  - 保持数据一致性，避免外键约束复杂性
  - 支持瀑布流等需要尺寸信息的布局组件

#### 📝 JSON 存储示例：
```json
{
  "cover_image": "https://example.com/cover.jpg",
  "cover_width": 1200,
  "cover_height": 1600,
  "images": [
    {
      "url": "https://example.com/image1.jpg",
      "width": 1200,
      "height": 1600
    },
    {
      "url": "https://example.com/image2.jpg", 
      "width": 800,
      "height": 1200
    }
  ]
}
```

## 🚀 核心特性

### 1. 真实数据兼容
- 完全基于 `data.json` 的实际数据结构设计
- 支持现有数据的无缝迁移
- 保持与前端数据格式的一致性

### 2. 多媒体支持
- **图片**: 支持多种尺寸和场景
- **视频**: 包含时长、分辨率等元数据
- **封面**: 独立的封面管理系统

### 3. 性能优化
- **冗余设计**: 在主表存储常用统计数据
- **索引优化**: 针对查询场景添加合适索引
- **分表设计**: 图片信息独立存储

### 4. 安全性
- **令牌机制**: 支持安全令牌验证
- **追踪功能**: 完整的操作追踪链路
- **状态管理**: 细粒度的内容状态控制

## 📈 查询示例

### 1. 获取笔记列表（带封面）
```sql
SELECT 
  n.auto_id,
  n.id as external_id,
  n.title,
  n.cover_url_preview,
  n.cover_width,
  n.cover_height,
  n.note_type,
  n.likes_count,
  u.nickname,
  u.avatar
FROM Uni_notes n
LEFT JOIN Uni_users u ON n.user_id = u.id
WHERE n.status = 1 AND n.visibility = 1
ORDER BY n.created_at DESC
LIMIT 20;
```

### 2. 获取笔记详情（含图片）
```sql
-- 通过外部ID获取笔记基本信息
SELECT * FROM Uni_notes WHERE id = '68d30a61000000001201db4b';

-- 通过auto_id获取笔记基本信息（推荐，性能更好）
SELECT * FROM Uni_notes WHERE auto_id = 1;

-- 获取笔记图片信息（包含尺寸信息用于瀑布流布局）
SELECT 
  auto_id,
  title,
  cover_image,
  cover_width,
  cover_height,
  images,
  JSON_LENGTH(images) as image_count
FROM Uni_notes 
WHERE auto_id = 1;

-- 提取JSON中的图片信息（包含尺寸）
SELECT 
  auto_id,
  title,
  cover_image,
  cover_width,
  cover_height,
  JSON_EXTRACT(images, '$[0].url') as first_image_url,
  JSON_EXTRACT(images, '$[0].width') as first_image_width,
  JSON_EXTRACT(images, '$[0].height') as first_image_height,
  JSON_EXTRACT(images, '$[1].url') as second_image_url,
  JSON_EXTRACT(images, '$[1].width') as second_image_width,
  JSON_EXTRACT(images, '$[1].height') as second_image_height
FROM Uni_notes 
WHERE auto_id = 1;

-- 瀑布流布局查询：获取所有笔记的封面图片和尺寸
SELECT 
  auto_id,
  title,
  cover_image,
  cover_width,
  cover_height,
  ROUND(cover_width / cover_height, 2) as aspect_ratio
FROM Uni_notes 
WHERE status = 1 AND cover_image IS NOT NULL
ORDER BY created_at DESC;
```

### 3. 按类型查询
```sql
-- 获取视频笔记
SELECT * FROM Uni_notes 
WHERE note_type = 'video' AND status = 1
ORDER BY likes_count DESC;

-- 获取图文笔记
SELECT * FROM Uni_notes 
WHERE note_type = 'normal' AND status = 1
ORDER BY created_at DESC;
```

## 🔧 迁移建议

### 1. 数据迁移
```sql
-- 迁移现有笔记数据
UPDATE notes SET 
  note_type = CASE 
    WHEN video_url IS NOT NULL THEN 'video'
    ELSE 'normal'
  END;

-- 迁移封面数据
UPDATE notes SET 
  cover_url_preview = cover_image,
  cover_url_default = cover_image
WHERE cover_image IS NOT NULL;
```

### 2. 应用层适配
- 更新API接口，支持新的字段结构
- 前端组件适配多尺寸图片显示
- 实现图片懒加载和渐进式加载

## 📁 文件结构

```
database/
├── schema/
│   └── 02_notes.sql              # 优化后的笔记表（包含简化图片存储）
├── init.sql                      # 更新的初始化脚本
└── notes_optimization_README.md  # 本文档
```

## 🎯 后续优化方向

1. **图片处理**: 集成图片压缩和格式转换
2. **CDN集成**: 支持多CDN图片分发  
3. **JSON索引**: 为images字段创建虚拟列索引提升查询性能
4. **缓存策略**: 热门内容缓存机制
5. **数据迁移**: 提供从复杂图片表到简化存储的迁移工具

## ⚠️ 注意事项

1. **混合ID设计**: 
   - 所有外键关联使用`auto_id`而非`id`字段
   - 外部平台ID(`id`)可为空，仅用于数据兼容
   - 查询时优先使用`auto_id`以获得更好性能

2. **外键约束更新**: 已更新所有相关表的外键约束指向`notes.auto_id`
   - `comments.note_id` → `notes.auto_id`
   - `collects.note_id` → `notes.auto_id`
   - `shares.note_id` → `notes.auto_id`
   - `note_tags.note_id` → `notes.auto_id`
   - `user_behaviors.note_id` → `notes.auto_id`
   - `recommendations.note_id` → `notes.auto_id`
   - `trending_notes.note_id` → `notes.auto_id`

3. **简化图片存储**: 
   - 使用JSON字段存储图片列表，避免复杂的表关联
   - 封面图片直接存储在`cover_image`字段中
   - 支持JSON函数进行图片数据查询和操作

4. **字段长度**: 注意URL字段的长度限制
5. **索引维护**: 定期优化查询索引
6. **数据一致性**: 确保统计字段的准确性