# 用户注册系统优化方案

## 概述

为了支持用户首次使用时的账号注册和密码登录功能，我们对用户表进行了全面优化，添加了完整的账号管理、密码存储、验证机制和安全防护功能。

## 优化内容

### 1. 核心注册字段

#### 新增的关键字段
```sql
`password_hash` varchar(255) NOT NULL COMMENT '密码哈希值（bcrypt加密）'
```

#### 字段说明调整
- `username`: 用户名（登录账号） - 作为主要登录凭证
- `nickname`: 昵称（显示名称） - 用于界面显示
- `email`: 邮箱 - 支持邮箱登录和找回密码

### 2. 账号验证系统

#### 验证状态字段
```sql
`email_verified` tinyint(1) DEFAULT 0 COMMENT '邮箱验证状态：0-未验证，1-已验证'
```

#### 验证令牌字段
```sql
`email_verify_token` varchar(64) DEFAULT NULL COMMENT '邮箱验证令牌',
`captcha_token` varchar(64) DEFAULT NULL COMMENT '图片验证码令牌',
`captcha_expires_at` timestamp NULL DEFAULT NULL COMMENT '图片验证码过期时间'
```

#### 图片验证码系统
- **用途**: 防止机器人注册和暴力破解
- **生成**: 服务端生成随机图片验证码和对应的token
- **验证**: 用户输入验证码，服务端验证token和答案
- **过期**: 验证码有效期为5分钟，过期后需重新获取

### 3. 用户角色权限系统

#### 角色字段
```sql
`role` enum('creator', 'admin') DEFAULT 'creator' COMMENT '用户角色：creator-创作者，admin-管理员'
```

#### 角色权限说明
- **creator（创作者）**: 默认角色，所有注册用户的初始角色
  - 可以发布和管理自己的内容（笔记、视频等）
  - 可以查看自己的数据统计
  - 可以进行互动操作（点赞、收藏、评论等）
  - 可以管理自己的个人资料

- **admin（管理员）**: 超级管理员角色，仅限系统管理员
  - 拥有所有creator权限
  - 可以管理所有用户账号
  - 可以审核和管理所有内容
  - 可以查看系统统计数据
  - 可以进行系统配置和维护

### 4. 安全防护机制

#### 登录安全
```sql
`login_failed_count` int(11) DEFAULT 0 COMMENT '登录失败次数',
`locked_until` timestamp NULL DEFAULT NULL COMMENT '账号锁定到期时间',
`last_login_ip` varchar(45) DEFAULT NULL COMMENT '最后登录IP'
```

#### 密码重置
```sql
`password_reset_token` varchar(64) DEFAULT NULL COMMENT '密码重置令牌',
`password_reset_expires_at` timestamp NULL DEFAULT NULL COMMENT '密码重置令牌过期时间'
```

#### 账号状态
```sql
`status` tinyint(1) DEFAULT 1 COMMENT '状态：0-禁用，1-正常，2-待验证'
```

### 4. 索引优化

#### 新增索引
```sql
KEY `idx_email_verified` (`email_verified`),
KEY `idx_phone_verified` (`phone_verified`),
KEY `idx_email_verify_token` (`email_verify_token`),
KEY `idx_password_reset_token` (`password_reset_token`),
KEY `idx_locked_until` (`locked_until`)
```

## 注册流程设计

### 1. 用户注册流程

```mermaid
graph TD
    A[用户填写注册信息] --> B[验证用户名/邮箱唯一性]
    B --> C[密码加密存储]
    C --> D[创建用户记录]
    D --> E[发送邮箱验证]
    E --> F[用户点击验证链接]
    F --> G[激活账号]
```

#### 注册步骤
1. **信息收集**: 用户名、密码、邮箱
2. **图片验证码**: 验证用户输入的图片验证码
3. **唯一性验证**: 检查用户名、邮箱是否已存在
4. **密码加密**: 使用 bcrypt 算法加密密码
5. **创建账号**: 状态设为"待验证"(status=2)
6. **发送验证**: 邮箱验证链接
7. **账号激活**: 验证成功后状态改为"正常"(status=1)

### 2. 登录验证流程

```mermaid
graph TD
    A[用户输入登录信息] --> B[检查账号状态]
    B --> C{账号是否锁定?}
    C -->|是| D[返回锁定提示]
    C -->|否| E[验证密码]
    E --> F{密码正确?}
    F -->|否| G[增加失败次数]
    G --> H{失败次数超限?}
    H -->|是| I[锁定账号]
    H -->|否| J[返回错误提示]
    F -->|是| K[重置失败次数]
    K --> L[更新登录信息]
    L --> M[登录成功]
```

## 安全特性

### 1. 密码安全
- **加密算法**: 使用 bcrypt 算法，成本因子为 10
- **哈希示例**: `$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi`
- **密码策略**: 建议最少8位，包含字母数字特殊字符

### 2. 防暴力破解
- **失败计数**: 记录连续登录失败次数
- **账号锁定**: 失败5次后锁定30分钟
- **IP记录**: 记录最后登录IP，便于异常检测

### 3. 验证机制
- **邮箱验证**: 64位随机令牌，24小时有效
- **图片验证码**: 4-6位字符，5分钟有效，防止机器人注册
- **密码重置**: 安全令牌，1小时有效

## 数据库查询示例

### 1. 用户注册
```sql
-- 检查用户名是否存在
SELECT COUNT(*) FROM Uni_users WHERE username = ?;

-- 检查邮箱是否存在
SELECT COUNT(*) FROM Uni_users WHERE email = ?;

-- 创建新用户
INSERT INTO Uni_users (username, password_hash, nickname, email, email_verify_token, status) 
VALUES (?, ?, ?, ?, ?, 2);
```

### 2. 用户登录
```sql
-- 获取用户信息进行登录验证
SELECT id, username, password_hash, status, login_failed_count, locked_until
FROM Uni_users 
WHERE (username = ? OR email = ?) AND status IN (1, 2);

-- 更新登录信息
UPDATE Uni_users 
SET last_login_at = NOW(), last_login_ip = ?, login_failed_count = 0 
WHERE id = ?;

-- 增加失败次数
UPDATE Uni_users 
SET login_failed_count = login_failed_count + 1 
WHERE id = ?;

-- 锁定账号
UPDATE Uni_users 
SET locked_until = DATE_ADD(NOW(), INTERVAL 30 MINUTE) 
WHERE id = ?;
```

### 3. 邮箱验证
```sql
-- 验证邮箱令牌
SELECT id FROM Uni_users 
WHERE email_verify_token = ? AND verify_code_expires_at > NOW();

-- 激活账号
UPDATE Uni_users 
SET email_verified = 1, status = 1, email_verify_token = NULL 
WHERE id = ?;
```

### 4. 密码重置
```sql
-- 生成重置令牌
UPDATE Uni_users 
SET password_reset_token = ?, password_reset_expires_at = DATE_ADD(NOW(), INTERVAL 1 HOUR) 
WHERE email = ?;

-- 验证重置令牌
SELECT id FROM Uni_users 
WHERE password_reset_token = ? AND password_reset_expires_at > NOW();

-- 更新密码
UPDATE Uni_users 
SET password_hash = ?, password_reset_token = NULL, password_reset_expires_at = NULL 
WHERE id = ?;
```

## 测试数据

### 默认测试账号
```sql
-- 用户名: admin, 密码: 123456
-- 用户名: testuser1, 密码: 123456  
-- 用户名: testuser2, 密码: 123456
```

所有测试账号的密码哈希值为: `$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi`

## 实施建议

### 1. 前端实现
- 注册表单验证（用户名格式、密码强度）
- 登录状态管理（JWT Token）
- 验证码倒计时功能
- 密码强度指示器

### 2. 后端实现
- 密码加密/验证服务
- 邮件/短信发送服务
- 登录限制中间件
- 安全日志记录

### 3. 运维监控
- 异常登录告警
- 账号锁定统计
- 验证码发送量监控
- 密码重置频率分析

## 未来扩展

### 1. 多因素认证
- TOTP 动态密码
- 短信验证码
- 生物识别支持

### 2. 社交登录
- 微信登录
- QQ登录
- GitHub登录

### 3. 安全增强
- 设备指纹识别
- 异地登录提醒
- 登录行为分析