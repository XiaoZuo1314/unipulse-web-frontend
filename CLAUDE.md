# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

"知校" - 一个 Vue 3 社交媒体应用（类似小红书），主要功能包括：
- 瀑布流布局的笔记卡片展示
- 双 token 用户认证系统
- WebSocket 实时消息通知
- 笔记发布（图文/视频）、评论、点赞、关注
- 草稿箱功能（localStorage 存储）
- 用户主页和动态
- AI 智能助手聊天
- 私信聊天功能

## 常用命令

```bash
# 开发
pnpm dev              # 启动开发服务器（代理 /api 到 localhost:8080）
pnpm build            # 类型检查 + 生产构建
pnpm build-only       # 仅构建，不进行类型检查
pnpm type-check       # 运行 vue-tsc 类型检查
pnpm preview          # 预览生产构建

# 代码质量
pnpm lint             # ESLint 检查并自动修复
pnpm format           # Prettier 格式化代码
```

## 架构说明

### HTTP 请求与 Token 管理

应用使用双 token 认证系统（[`utils/request.ts`](src/utils/request.ts)）：
- **accessToken**：短期有效，通过请求头 `accessToken` 发送
- **refreshToken**：长期有效，用于刷新 accessToken
- 当 API 返回 `code: 501` 时，请求会被加入队列，自动刷新 token 后重试
- 当 API 返回 `code: 600` 时，用户被完全登出

Token 直接从 `localStorage['user-store']` 读取（而非通过 Pinia），避免循环依赖。

### WebSocket 实时通知

[`utils/websocket.ts`](src/utils/websocket.ts) 提供单例 WebSocket 管理器：
- 自动重连，指数退避（最多 5 次）
- 每 30 秒发送一次心跳
- 基于 `on(msgType, handler)` 的消息类型路由
- 使用方式：`getWebSocket(uid)` 返回单例实例

**消息类型映射 (msgType)**：
- `0`：未读计数更新（点赞、评论、关注）
- `1`：聊天消息
- `5`：聊天用户列表更新
- `-1`：连接状态事件（connected/disconnected）

### 状态管理 (Pinia)

位于 [`src/stores/`](src/stores/)：
- **userStore**：用户信息、token、登录状态（持久化到 localStorage）
- **notificationStore**：通知列表、点赞/评论/关注的未读计数
- **chatStore**：聊天用户列表、聊天记录、WebSocket 消息处理
- **aiChatStore**：AI 聊天会话管理、消息记录（会话列表持久化）

所有 store 使用 `pinia-plugin-persistedstate` 进行 localStorage 持久化。

### API 组织

位于 [`src/api/`](src/api/)，按功能模块划分：
- `login/`、`register/` - 登录注册
- `note/` - 笔记 CRUD 和用户动态
- `comment/`、`likeOrCollection/`、`follower/` - 社交互动
- `notification/` - 通知获取和标记已读
- `publish/` - 笔记发布
- `chat/` - 聊天消息发送和记录获取
- `aiChat/` - AI 聊天（含模拟数据和响应）

每个 API 模块导出使用 `utils/request.ts` 实例的函数。

### 路由

[`src/router/index.ts`](src/router/index.ts) 使用路由守卫：
- `meta.requiresAuth`：需要登录的受保护路由
- 缺少 token 时弹出 ElMessageBox 确认框，确认后跳转到 `/login`
- 使用 NProgress 显示页面加载进度条

### 布局结构

项目在 [`App.vue`](src/App.vue) 中实现多级嵌套布局：

```
App.vue
├── 全屏页面（登录、注册、笔记详情等）- isFullScreenPage
│   └── <router-view> 全屏显示
│
└── 正常页面布局
    ├── TopNav（顶部导航）
    └── 主体区域（flex-1）
        ├── SideNav（侧边导航）
        └── 内容区域（router-view）
```

**导航组件**：
- [`TopNav`](src/components/TopNav/index.vue)：Logo、搜索框、用户菜单、消息通知
- [`SideNav`](src/components/SideNav/index.vue)：功能导航（发现、通知、消息、AI、发布、个人）
- [`NavBar`](src/components/NavBar/index.vue)：分类标签导航（用于笔记分类筛选）

**响应式设计**：
- 瀑布流列数根据屏幕宽度动态调整（1-5 列）
- 侧边栏宽度：`sm:48px → md:56px → lg:64px`
- AI 聊天页：移动端抽屉式侧边栏，桌面端固定显示

### 组件自动导入

Element Plus 组件通过 `unplugin-vue-components` 自动导入（见 [`vite.config.ts`](vite.config.ts)），无需手动导入 `<el-button>`、`<el-icon>` 等组件。

### 样式

- **Tailwind CSS**：工具优先 CSS，配置见 [`tailwind.config.js`](tailwind.config.js)
- **SCSS**：全局变量/混入在 [`styles/global.scss`](src/styles/global.scss)，自动注入到所有 `.scss` 文件
- **CSS 变量**：用于主题（`--color-bg`、`--color-secondary` 等）

## 开发模式

### 瀑布流组件使用
[`components/Waterfall/index.vue`](src/components/Waterfall/index.vue) 提供高性能瀑布流布局：
```typescript
interface IWaterFallProps {
  gap: number        // 卡片间隔
  column: number     // 瀑布流列数
  bottom: number     // 距底距离（触底加载阈值）
  pageSize: number   // 每页数据量
  request: (page: number, pageSize: number) => Promise<ICardItem[]>
}

// 使用示例
<Waterfall
  :gap="16"
  :column="5"
  :bottom="50"
  :pageSize="20"
  :request="fetchNotes"
>
  <template #item="{ item, imageHeight, index }">
    <UniCard :detail="..." />
  </template>
</Waterfall>
```

### 添加新的 API 调用
在 `src/api/[feature]/` 下创建新文件：
```typescript
import request from '@/utils/request'

export const fetchData = async (params: any) => {
  return request.get('/web/endpoint', params)
}
```

### 添加新的 Store
在 `src/stores/` 中创建，从 `index.ts` 导出，使用 Pinia Composition API 风格，需要持久化时添加 `persist` 选项。

### 表单验证
[`hooks/useFormValidation.ts`](src/hooks/useFormValidation.ts) 提供通用表单验证：
```typescript
import { useFormValidation, commonValidationRules } from '@/hooks/useFormValidation'

const { errors, validateForm, validateField } = useFormValidation({
  rules: {
    username: commonValidationRules.username,
    password: commonValidationRules.loginPassword,
  },
  fieldNames: { username: '账号', password: '密码' },
  formData: reactive({ username: '', password: '' }),
})

// 预定义规则：username, loginUsername, nickname, loginPassword, registerPassword, phone
// confirmPassword 为函数：commonValidationRules.confirmPassword('password')
```

### WebSocket 消息处理
```typescript
import { getWebSocket } from '@/utils/websocket'

const ws = getWebSocket(userId)
ws.connect()
ws.on(messageType, (data) => { /* 处理消息 */ })
// 返回取消订阅函数
```

### 跨页面通信（私信功能）
使用 URL query 参数传递用户信息，实现从其他页面跳转到聊天页面：
```typescript
// 跳转时携带用户信息
router.push({
  path: '/message',
  query: {
    uid: targetUserId,
    username: targetUsername,
    avatar: targetAvatar
  }
})

// 聊天页面接收参数
const targetUid = route.query.uid as string
const targetUsername = route.query.username as string
const targetAvatar = route.query.avatar as string
```

### AI 聊天页面
[`views/aiChat/index.vue`](src/views/aiChat/index.vue) 独立的 AI 聊天模块：
- **路由**：`/ai-chat`
- **状态管理**：`aiChatStore` 管理会话列表和消息
- **组件结构**：
  - `AIWelcome.vue` - 欢迎页（含建议提示）
  - `ChatMessage.vue` - 消息气泡
  - `ChatInput.vue` - 输入区域
  - `ChatHistory.vue` - 历史对话侧边栏
  - `TypingIndicator.vue` - 输入中动画
- **响应式**：移动端侧边栏抽屉式，PC 端固定显示

### 发布页面
[`views/publish/index.vue`](src/views/publish/index.vue) 笔记发布模块：
- **上传类型**：支持图片和视频上传，通过 Tab 切换
- **草稿箱**：使用 localStorage 存储，支持保存、恢复、删除草稿
- **退出确认**：使用 `onBeforeRouteLeave` 路由守卫，有内容时弹窗确认
- **noteType**：`0` = 图文，`1` = 视频，由上传类型决定

### 视频播放
使用 Plyr 播放器（已安装 `plyr` 包）：
- 笔记详情页根据 `noteType` 区分图片轮播和视频播放
- 视频容器使用黑色背景 + flex 居中布局
- 导入方式：`import Plyr from 'plyr'` + `import 'plyr/dist/plyr.css'`

### 消息时间显示
聊天消息时间显示参考微信逻辑：
- 按时间间隔分组，超过 5 分钟才显示新时间戳
- 时间戳居中显示，灰色背景胶囊样式
- 格式：当天 `HH:mm`，昨天 `昨天 HH:mm`，本周 `周X HH:mm`，今年 `M月D日`，往年 `YYYY年M月D日`

## 开发注意事项

- Node 版本要求：`^20.19.0 || >=22.12.0`
- WebSocket 服务器地址：`ws://localhost:8080/web/ws/{uid}`
- API 代理：`/api` → `http://localhost:8080`（重写时移除 `/api` 前缀）

### 重要类型说明

`NoteItem` 中的部分字段是字符串类型，比较时需注意：
- `noteType: string | null` - 比较 `noteType === '1'` 而非 `=== 1`
- `isLike: string | null` - 值为 `"true"` 或 `"false"` 字符串
- `isCollection: string | null` - 同上
- `isFollow: string | null` - 同上

### TypeScript 配置

[`tsconfig.app.json`](tsconfig.app.json) 已配置：
- `allowSyntheticDefaultImports: true` - 支持无默认导出的模块（如 Plyr）
- `esModuleInterop: true` - 支持 CommonJS 模块导入
