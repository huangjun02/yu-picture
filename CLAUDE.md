# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with this repository.

## 项目概况

yu-picture-frontend — 图片管理后台前端。基于 Vue 3 + TypeScript + Vite 脚手架刚初始化，首页为欢迎页，核心页面和路由正在逐步扩展。

## 技术栈

| 类别 | 选型 | 用途 |
|------|------|------|
| 框架 | Vue 3.5 (Composition API) | UI 层 |
| 构建 | Vite 5 | 开发与打包 |
| 语言 | TypeScript 5.6 | 静态类型 |
| UI 库 | Ant Design Vue 4（全局引入） | 组件库 |
| 状态 | Pinia 2 | 全局状态 |
| 路由 | Vue Router 4（web history） | SPA 路由 |
| HTTP | Axios | 后端调用 |
| 代码生成 | @umijs/openapi 1.14.1 | 从后端 OpenAPI 规范生成 TS 接口与类型 |

## 常用命令

```bash
# 安装依赖
npm install

# 启动开发服务器（端口由 Vite 默认分配，首次运行提示）
npm run dev

# 类型检查 + 生产构建
npm run build

# 仅构建（不类型检查）
npm run build-only

# 仅类型检查
npm run type-check

# ESLint 自动修复
npm run lint

# Prettier 格式化 src/
npm run format

# 从后端 OpenAPI 规范重新生成 API 调用代码（运行前必须先启动后端）
npm run openapi
```

后端运行在 `http://localhost:8123`，`openapi` 命令拉取 `http://localhost:8123/api/v2/api-docs`。

## 项目结构

```
src/
├── api/                              # 接口调用层
│   ├── index.ts                      # 统一导出
│   ├── mainController.ts             # 后端接口（由 npm run openapi 生成）
│   └── typings.d.ts                  # 生成的响应类型（如 API.BaseResponseString_）
├── assets/                           # 静态资源（图片等）
├── components/                       # 通用组件
│   ├── HelloWorld.vue                # 样板（移除或替换）
│   ├── TheWelcome.vue / WelcomeItem.vue  # 样板（移除或替换）
│   └── icons/                        # 图标组件（含 GlobalHeader.vue）
├── layouts/
│   └── BasicLayout.vue               # 经典上中下布局：Header + router-view + Footer
├── pages/                            # 页面级组件（HomePage.vue 等）
├── router/
│   └── index.ts                      # 路由配置
├── stores/
│   ├── counter.ts                    # 计数样板（可删除）
│   └── loginUser.ts                  # 登录态 store（当前占位实现）
├── views/                            # 样板视图（HomeView、AboutView）
├── App.vue                           # 根组件（挂载 router-view，启动时调 healthUsingGet）
├── main.ts                           # 启动入口：注册 Antd / Pinia / Router
└── request.ts                        # Axios 实例（baseURL、拦截器）

index.html                            # 应用 HTML 入口
vite.config.ts                        # Vite 配置
tsconfig.json / tsconfig.app.json / tsconfig.node.json  # TypeScript 配置
openapi.config.js                     # OpenAPI 代码生成配置
```

## 架构约定

### 路径别名

`@` → `src/`（Vite + tsconfig 均已配置）。所有内部导入用 `@/...`。

### HTTP 请求封装

所有后端请求使用 `src/request.ts` 中的 Axios 实例：

- `baseURL`: `http://localhost:8123`
- `withCredentials: true`（携带 Cookie）
- 超时 60s

响应拦截器处理 `code === 40100`（未登录）：
- 自动跳转 `/user/login?redirect=<当前 URL>`
- 排除 `/user/get/login` 和已在登录页的请求，避免循环跳转

**新增需要登录的接口**，后端返回 `40100` 即可复用此拦截逻辑。

### API 接口代码生成

运行 `npm run openapi` 会覆盖 `src/api/mainController.ts` 和 `src/api/typings.d.ts`。这两个文件**不要手动编辑**——每次后端接口变更都通过重新生成来同步。

调用示例：
```ts
// 由 openapi 生成
import { healthUsingGet } from '@/api/mainController'

// 在组件或逻辑中使用
const res = await healthUsingGet()
```

### UI 布局

默认布局是 `BasicLayout.vue`（GlobalHeader + router-view + footer），挂在 `/` 路由下。需要登录态的全局逻辑（如用户信息拉取）放在 `App.vue` 的启动阶段或 `loginUser.ts` store 中扩展。

### Pinia 登录态

`useLoginUserStore` 当前是占位实现：
- `loginUser.userName = "未登录"`
- `fetchLoginUser()` 是空方法

后续扩展时按如下模式：
```ts
export const useLoginUserStore = defineStore('loginUser', () => {
  const loginUser = ref<API.UserVO>({ userName: '未登录' })

  async function fetchLoginUser() {
    // 调用 GET /api/user/get/login，更新 loginUser
  }
  // ...
})
```

### Ant Design Vue

- 全局在 `main.ts` 通过 `app.use(Antd)` 注册
- 样式在 `main.ts` 引入 `ant-design-vue/dist/reset.css`
- 不需要在每个组件再引入样式或组件
- 组件命名：`<a-layout>`、`<a-button>` 等（a- 前缀）

## 编码规范

- **PascalCase**：组件（`GlobalHeader.vue`、`HomePage.vue`）
- **camelCase**：变量/函数/方法（`getUserById`、`loginUser`）
- **UPPER_SNAKE_CASE**：常量（`MAX_PAGE_SIZE`）
- **kebab-case**：文件名（`login-user.ts`、`global-header.vue`）
- TypeScript 严格模式，禁止 `any`（用 `unknown` 替代）
- 函数参数/返回值显式类型
- 函数单一职责，参数 ≤4 个，超 4 个改对象传参
- 函数行数 ≤80，单文件 ≤500 行
- UI 文案用中文

## 注意事项

- 本项目是 AICoding monorepo 的子项目之一，但不是独立 git 仓库——版本控制由根目录管理
- 删除文件、修改 `.env`、`openapi.json` 等全局资源前需确认影响范围
- `node_modules/`、`dist/`、`*.local` 已在根 `.gitignore` 中排除
- 该项目与 `yu-picture-backend` 配对使用，后端 context-path `/`api`、前端 axios baseURL `http://localhost:8123` 需保持一致
