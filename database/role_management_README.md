# 用户角色权限管理系统

## 概述

本系统实现了基于角色的权限控制（RBAC），将用户分为两个角色：创作者（creator）和管理员（admin）。所有注册用户默认为创作者角色，只有系统管理员拥有admin角色。

## 角色定义

### Creator（创作者）
- **权限范围**: 个人内容管理
- **主要功能**:
  - 发布和编辑自己的笔记、视频
  - 管理个人资料和设置
  - 查看个人数据统计
  - 进行社交互动（点赞、评论、关注等）
  - 管理个人收藏夹

### Admin（管理员）
- **权限范围**: 系统全局管理
- **主要功能**:
  - 所有creator权限
  - 用户账号管理（查看、禁用、删除）
  - 内容审核和管理
  - 系统数据统计查看
  - 系统配置和维护

## 常用SQL查询

### 1. 用户角色查询

#### 查询所有管理员
```sql
SELECT id, username, nickname, email, created_at 
FROM Uni_users 
WHERE role = 'admin' AND status = 1;
```

#### 查询所有创作者
```sql
SELECT id, username, nickname, email, created_at 
FROM Uni_users 
WHERE role = 'creator' AND status = 1
ORDER BY created_at DESC;
```

#### 统计各角色用户数量
```sql
SELECT 
    role,
    COUNT(*) as user_count,
    COUNT(CASE WHEN status = 1 THEN 1 END) as active_count
FROM Uni_users 
GROUP BY role;
```

### 2. 权限验证查询

#### 验证用户是否为管理员
```sql
SELECT COUNT(*) as is_admin
FROM Uni_users 
WHERE id = ? AND role = 'admin' AND status = 1;
```

#### 验证用户是否有权限访问内容
```sql
-- 检查用户是否可以编辑指定笔记（只能编辑自己的内容，除非是管理员）
SELECT 
    CASE 
        WHEN u.role = 'admin' THEN 1
        WHEN n.user_id = u.id THEN 1
        ELSE 0
    END as can_edit
FROM Uni_users u
LEFT JOIN Uni_notes n ON n.id = ?
WHERE u.id = ?;
```

### 3. 角色管理操作

#### 设置用户为管理员（谨慎操作）
```sql
UPDATE Uni_users 
SET role = 'admin', updated_at = CURRENT_TIMESTAMP
WHERE username = ? AND status = 1;
```

#### 将管理员降级为创作者
```sql
UPDATE Uni_users 
SET role = 'creator', updated_at = CURRENT_TIMESTAMP
WHERE id = ? AND username != 'admin';  -- 保护主管理员账号
```

### 4. 内容管理查询

#### 管理员查看所有用户内容统计
```sql
SELECT 
    u.id,
    u.username,
    u.nickname,
    u.role,
    COUNT(n.id) as notes_count,
    COUNT(v.id) as videos_count,
    u.followers_count,
    u.created_at
FROM Uni_users u
LEFT JOIN Uni_notes n ON n.user_id = u.id
LEFT JOIN Uni_videos v ON v.user_id = u.id
WHERE u.status = 1
GROUP BY u.id
ORDER BY notes_count DESC, videos_count DESC;
```

#### 查看需要审核的内容（管理员功能）
```sql
-- 查看最近发布的内容（可用于内容审核）
SELECT 
    'note' as content_type,
    n.id,
    n.title,
    n.user_id,
    u.username,
    n.created_at
FROM Uni_notes n
JOIN Uni_users u ON n.user_id = u.id
WHERE n.created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)

UNION ALL

SELECT 
    'video' as content_type,
    v.id,
    v.title,
    v.user_id,
    u.username,
    v.created_at
FROM Uni_videos v
JOIN Uni_users u ON v.user_id = u.id
WHERE v.created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)

ORDER BY created_at DESC;
```

## 权限控制建议

### 1. 后端API权限控制
```sql
-- 在每个需要权限控制的API中，首先验证用户角色
-- 示例：检查用户是否有权限执行管理操作
SELECT role FROM Uni_users WHERE id = ? AND status = 1;
```

### 2. 前端界面权限控制
- 根据用户角色显示不同的菜单和功能
- creator用户只能看到个人管理相关功能
- admin用户可以看到所有管理功能

### 3. 数据访问权限
- creator只能访问和修改自己的数据
- admin可以访问所有用户的数据
- 敏感操作（如删除用户、系统配置）仅限admin

## 安全注意事项

1. **管理员账号保护**: 确保至少有一个admin账号不能被降级
2. **权限升级审计**: 记录所有角色变更操作
3. **API权限验证**: 每个API调用都要验证用户权限
4. **前端权限隐藏**: 前端隐藏无权限功能，但后端必须验证
5. **日志记录**: 记录所有管理员操作日志

## 扩展建议

如果未来需要更复杂的权限系统，可以考虑：
1. 添加更多角色类型（如编辑、审核员等）
2. 实现基于资源的细粒度权限控制
3. 添加权限组和权限继承机制
4. 实现临时权限和权限过期机制