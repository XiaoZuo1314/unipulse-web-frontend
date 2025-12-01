# UniPluse Project

> 基于 Vue 3 + TypeScript + Vite 构建的现代化前端项目

## 📋 项目简介

UniPluse Project 是一个使用现代前端技术栈构建的 Web 应用程序，采用 Vue 3 组合式 API、TypeScript、Vite 构建工具，并集成了 Ant Design Vue、Tailwind CSS 等优秀的 UI 框架和工具库。

## ✨ 特性

- 🚀 **Vue 3** - 使用最新的 Vue 3 组合式 API
- 🔷 **TypeScript** - 完整的 TypeScript 支持
- ⚡ **Vite** - 极速的开发体验和构建性能
- 🎨 **Tailwind CSS** - 原子化 CSS 框架，快速构建现代 UI
🔷 **Element Plus** - 基于 Vue 3 的组件库
- 🍍 **Pinia** - 新一代状态管理库
- 🛣️ **Vue Router** - 官方路由管理器
- 🎯 **HarmonyOS 字体** - 集成鸿蒙字体，提供更好的视觉体验
- 📦 **自动导入** - 组件自动导入，提升开发效率
- 🔧 **ESLint + Prettier** - 代码规范和格式化
- 🔍 **Vue DevTools** - 开发调试工具

## 🛠️ 技术栈

### 核心框架
- **Vue 3.5.18** - 渐进式 JavaScript 框架
- **TypeScript 5.8** - JavaScript 的超集
- **Vite 7.0.6** - 下一代前端构建工具

### UI 框架
- **Tailwind CSS 3.4.17** - 原子化 CSS 框架
- **Element Plus 2.11.7** - 基于 Vue 3 的组件库

### 状态管理与路由
- **Pinia 3.0.3** - Vue 官方推荐的状态管理库
- **Vue Router 4.5.1** - Vue.js 官方路由管理器

### 开发工具
- **ESLint 9.31.0** - 代码质量检查
- **Prettier 3.6.2** - 代码格式化
- **Sass 1.93.0** - CSS 预处理器
- **Vue DevTools** - Vue 开发者工具

## 📁 项目结构

```
unipluse-project/
├── public/                 # 静态资源
├── src/
│   ├── actions/           # 业务逻辑处理
│   ├── api/               # API 接口
│   ├── assets/            # 资源文件
│   │   ├── fonts/         # 字体文件 (HarmonyOS)
│   │   ├── images/        # 图片资源
│   │   └── styles/        # 样式文件
│   ├── components/        # 公共组件
│   ├── router/            # 路由配置
│   ├── stores/            # Pinia 状态管理
│   ├── types/             # TypeScript 类型定义
│   ├── utils/             # 工具函数
│   ├── views/             # 页面组件
│   ├── App.vue            # 根组件
│   └── main.ts            # 应用入口
├── .vscode/               # VS Code 配置
├── tailwind.config.js     # Tailwind CSS 配置
├── vite.config.ts         # Vite 配置
└── package.json           # 项目依赖
```

## 🚀 快速开始

### 环境要求

- **Node.js**: ^20.19.0 || >=22.12.0
- **pnpm**: 推荐使用 pnpm 作为包管理器

### 安装依赖

```bash
# 使用 pnpm 安装依赖
pnpm install
```

### 开发环境

```bash
# 启动开发服务器
pnpm dev
```

访问 [http://localhost:5173](http://localhost:5173) 查看应用

### 构建生产版本

```bash
# 类型检查 + 构建
pnpm build

# 仅构建（跳过类型检查）
pnpm build-only

# 类型检查
pnpm type-check
```

### 预览生产版本

```bash
# 预览构建结果
pnpm preview
```

### 代码规范

```bash
# ESLint 检查并自动修复
pnpm lint

# Prettier 格式化代码
pnpm format
```

## 🎨 样式系统

### Tailwind CSS

项目使用 Tailwind CSS 作为主要的样式框架，配置了：

- **HarmonyOS 字体**: 默认字体设置为鸿蒙字体
- **自定义字体类**: `font-harmony` 专用字体类
- **完整的响应式支持**: 移动端优先的响应式设计

### 字体配置

```css
/* 默认字体 */
.font-sans { font-family: 'HarmonyOS', ... }

/* 专用字体类 */
.font-harmony { font-family: 'HarmonyOS', sans-serif }
```

## 🔧 开发配置

### VS Code 推荐扩展

项目已配置推荐的 VS Code 扩展：

- **Vue.volar** - Vue 3 语言支持
- **bradlc.vscode-tailwindcss** - Tailwind CSS 智能提示
- **dbaeumer.vscode-eslint** - ESLint 支持
- **esbenp.prettier-vscode** - Prettier 格式化
- **EditorConfig.EditorConfig** - 编辑器配置

### 自动导入

项目配置了组件自动导入：

- **Element Plus** 组件自动导入
- **Vue Router** 组件自动导入
- 无需手动 import，直接使用组件

## 📝 开发规范

### 代码风格

- 使用 **ESLint** 进行代码质量检查
- 使用 **Prettier** 进行代码格式化
- 遵循 **Vue 3** 组合式 API 最佳实践
- 使用 **TypeScript** 进行类型安全开发

### 提交规范

建议使用语义化提交信息：

```
feat: 新功能
fix: 修复问题
docs: 文档更新
style: 代码格式调整
refactor: 代码重构
test: 测试相关
chore: 构建/工具相关
```

## 🤝 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 🔗 相关链接

- [Vue 3 文档](https://vuejs.org/)
- [Vite 文档](https://vitejs.dev/)
- [Tailwind CSS 文档](https://tailwindcss.com/)
- [Element Plus 文档](https://element-plus.org/)
- [Pinia 文档](https://pinia.vuejs.org/)
- [TypeScript 文档](https://www.typescriptlang.org/)

---

**Happy Coding! 🎉**
