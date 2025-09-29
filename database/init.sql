-- UniPluse 项目数据库初始化脚本
-- 创建数据库
CREATE DATABASE IF NOT EXISTS `unipluse` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `unipluse`;

-- 执行所有表结构创建
SOURCE schema/01_users.sql;
SOURCE schema/02_notes.sql;
SOURCE schema/03_tags.sql;
SOURCE schema/04_interactions.sql;
SOURCE schema/05_comments.sql;
SOURCE schema/06_follows.sql;
SOURCE schema/07_recommendations.sql;
SOURCE schema/08_videos.sql;
SOURCE schema/09_video_interactions.sql;


-- 插入初始数据
-- 创建默认标签
INSERT INTO `Uni_tags` (`name`, `description`, `color`, `is_hot`, `sort_order`) VALUES
('Vue', 'Vue.js 前端框架相关内容', '#4FC08D', 1, 100),
('JavaScript', 'JavaScript 编程语言', '#F7DF1E', 1, 95),
('前端', '前端开发相关技术', '#61DAFB', 1, 90),
('TypeScript', 'TypeScript 类型系统', '#3178C6', 1, 85),
('CSS', 'CSS 样式设计', '#1572B6', 1, 80),
('React', 'React 前端框架', '#61DAFB', 1, 75),
('Node.js', 'Node.js 后端开发', '#339933', 1, 70),
('Vite', 'Vite 构建工具', '#646CFF', 0, 65),
('Tailwind', 'Tailwind CSS 框架', '#06B6D4', 0, 60),
('性能优化', 'Web 性能优化技巧', '#FF6B6B', 0, 55);

-- 创建测试用户（密码均为：123456）
INSERT INTO `Uni_users` (`username`, `password_hash`, `nickname`, `avatar`, `bio`, `status`, `role`) VALUES
('admin', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '系统管理员', 'https://picsum.photos/100/100?random=1', '系统超级管理员账号，拥有最高权限', 1, 'admin'),
('testuser1', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '前端小王', 'https://picsum.photos/100/100?random=2', '热爱前端开发的程序员', 1, 'creator'),
('testuser2', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '设计师小李', 'https://picsum.photos/100/100?random=3', 'UI/UX 设计师，关注用户体验', 1, 'creator');

-- 创建默认收藏夹
INSERT INTO `Uni_collections` (`user_id`, `name`, `description`, `is_public`) VALUES
(1, '默认收藏夹', '系统默认收藏夹', 0),
(2, '我的收藏', '个人收藏夹', 1);

-- 插入音乐数据
INSERT INTO `Uni_music` (`name`, `artist`, `album`, `duration`, `file_url`, `cover_url`) VALUES
('夜曲', '周杰伦', '十一月的萧邦', 233, '/music/nocturne.mp3', '/images/music/nocturne.jpg'),
('稻香', '周杰伦', '魔杰座', 223, '/music/rice_field.mp3', '/images/music/rice_field.jpg'),
('青花瓷', '周杰伦', '我很忙', 228, '/music/blue_and_white.mp3', '/images/music/blue_and_white.jpg');

-- 插入示例视频数据
INSERT INTO `Uni_videos` (`user_id`, `title`, `description`, `video_url`, `cover_url`, `duration`, `width`, `height`, `file_size`, `music_id`, `location`, `video_type`, `visibility`) VALUES
(1, '美食制作教程', '教你制作美味的家常菜', '/videos/cooking_tutorial.mp4', '/images/covers/cooking.jpg', 180, 1080, 1920, 52428800, 1, '北京市朝阳区', 'tutorial', 'public'),
(2, '旅行日记', '记录美好的旅行时光', '/videos/travel_diary.mp4', '/images/covers/travel.jpg', 240, 1080, 1920, 67108864, 2, '上海市浦东新区', 'lifestyle', 'public'),
(1, '舞蹈表演', '精彩的舞蹈表演视频', '/videos/dance_performance.mp4', '/images/covers/dance.jpg', 120, 1080, 1920, 41943040, 3, '广州市天河区', 'entertainment', 'public');

-- 插入示例笔记数据（包含图片宽高信息用于瀑布流布局）
-- auto_id 自动生成，id 保留外部平台ID
INSERT INTO `Uni_notes` (`id`, `user_id`, `title`, `content`, `cover_image`, `cover_width`, `cover_height`, `images`, `note_type`, `likes_count`, `xsec_token`, `track_id`, `status`) VALUES
('68d30a61000000001201db4b', 2, '游戏搭子就该只打游戏啊。', '分享一些游戏心得和体验...', 'http://sns-webpic-qc.xhscdn.com/202509241523/8305ae658585d9072519bde7741cedbd/notes_pre_post/1040g3k831mpp8c6h4qcg5oml4in0g6f9sgti9gg!nc_n_webp_mw_1', 1200, 1600, '[{"url":"http://sns-webpic-qc.xhscdn.com/202509241523/8305ae658585d9072519bde7741cedbd/notes_pre_post/1040g3k831mpp8c6h4qcg5oml4in0g6f9sgti9gg!nc_n_webp_mw_1","width":1200,"height":1600}]', 'normal', 23, 'ABz2nHKOmbDuYfItD8S7RAeBrfK64nnWpQq80bYS0lGAU=', '2fdbutqvzn7wvwspyukzu', 1),
('68d369c00000000013004dee', 3, '商家说这是脚环', '有趣的购物分享...', 'http://sns-webpic-qc.xhscdn.com/202509241523/088a4b135548015dd00f9ea84276915c/1040g00831mq4r6gpks6g5n8ckmmk4cubdaghib0!nc_n_webp_mw_1', 3072, 4096, '[{"url":"http://sns-webpic-qc.xhscdn.com/202509241523/088a4b135548015dd00f9ea84276915c/1040g00831mq4r6gpks6g5n8ckmmk4cubdaghib0!nc_n_webp_mw_1","width":3072,"height":4096}]', 'normal', 426, 'ABdzdlToZ9_TWEWMygwdiq9vKVrUxj8pQ2k_spMj1RzDw=', '2fdbutqvzn7wvwspyukzu', 1),
('68ce825f000000001101c5f9', 1, '傻人有傻芙', '有趣的视频内容分享', 'http://sns-webpic-qc.xhscdn.com/202509241523/86a1ea5cb615c4ea67ccd01a3cf54f92/1040g00831mlbknpmli005o0u60ng8opn4jhp9b0!nc_n_webp_mw_1', 1080, 1920, '[{"url":"http://sns-webpic-qc.xhscdn.com/202509241523/86a1ea5cb615c4ea67ccd01a3cf54f92/1040g00831mlbknpmli005o0u60ng8opn4jhp9b0!nc_n_webp_mw_1","width":1080,"height":1920}]', 'video', 931, 'ABQkvL8_zl5o9qp4ycrA1almDVdqLfFPEiGm134oeegTA=', '2fdbutqvzn7wvwspyukzu', 1);

-- 插入审核规则测试数据
INSERT INTO `Uni_review_rules` (`rule_name`, `rule_type`, `rule_config`, `action`, `priority`, `is_active`, `description`, `created_by`) VALUES
('敏感词检测', 'keyword', '{"keywords": ["广告", "推广", "微信", "QQ", "加我", "代购"], "match_type": "contains"}', 'flag', 100, 1, '检测笔记中是否包含敏感词汇', 1),
('内容长度检查', 'length', '{"min_length": 10, "max_length": 5000}', 'flag', 80, 1, '检查笔记内容长度是否符合要求', 1),
('外链检测', 'link', '{"allowed_domains": ["xhscdn.com", "xiaohongshu.com"], "block_suspicious": true}', 'flag', 90, 1, '检测笔记中的外部链接', 1),
('自动通过规则', 'custom', '{"conditions": {"user_level": ">=3", "history_violations": "<=2"}}', 'auto_approve', 60, 1, '优质用户自动通过审核', 1);

-- 插入审核记录测试数据
INSERT INTO `Uni_note_reviews` (`note_id`, `reviewer_id`, `review_status`, `review_reason`, `review_notes`, `auto_review`, `review_score`, `reviewed_at`) VALUES
(1, 1, 'approved', NULL, '内容健康，符合社区规范', 0, 95, NOW() - INTERVAL 1 DAY),
(2, 1, 'approved', NULL, '内容质量良好，图片清晰', 0, 88, NOW() - INTERVAL 2 HOUR),
(3, 1, 'pending', NULL, '待审核中', 0, NULL, NULL);

-- 插入审核统计测试数据
INSERT INTO `Uni_review_stats` (`reviewer_id`, `review_date`, `total_reviews`, `approved_count`, `rejected_count`, `pending_count`, `avg_review_time`, `avg_review_score`) VALUES
(1, CURDATE(), 10, 8, 1, 1, 45.5, 87.3),
(1, CURDATE() - INTERVAL 1 DAY, 15, 12, 2, 1, 52.8, 85.6);

COMMIT;