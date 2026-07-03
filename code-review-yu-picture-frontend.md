# Code Review: yu-picture-frontend

**审查日期**: 2026-07-02
**分支**: 77b911f
**审查范围**: 暂存区 + 工作区未提交变更

---

## 概述

项目基于 Vue 3 + TypeScript + Ant Design Vue + Pinia + Vite 搭建，处于早期初始化阶段。本次审查涵盖 7 个文件的变更和多个新增文件。整体结构合理，但存在几个需要在提交前修复的关键问题。

---

## 严重问题

### 1. 暂存了空文件，实际内容仅在工作区

**文件**: openapi.config.js、GlobalHeader.vue、HomePage.vue、equest.ts
**影响**: commit 会提交空文件，工作区内容丢失

四个文件以空文件状态被 git add 到暂存区，随后才写入内容。当前暂存区持有的是空文件（git 哈希 e69de29），工作区的内容未进入暂存区。

**修复**: 对四个文件重新 git add，将内容更新到暂存区。

---

### 2. 重复的 Pinia store 定义

**文件**:
- src/stores/counter.ts
- src/stores/loginUser.ts

**影响**: 运行时一个 store 会覆盖另一个，行为不可预期

两个文件都通过 defineStore("loginUser", ...) 定义了 id 相同的 store，导出的函数名也同为 useLoginUserStore。counter.ts 的 etchLoginUser 内部被注释掉，loginUser.ts 的实现为空。运行时 Pinia 以 id 为唯一标识，后注册的会覆盖前者。

**修复**: 删除 counter.ts（模板遗留产物），保留 loginUser.ts，补全 etchLoginUser 实现。

---

### 3. GlobalHeader 残留测试代码

**文件**: src/components/icons/GlobalHeader.vue

`	ypescript
setTimeout(() => {
  loginUserStore.setLoginUser({ id: 1, userName: "测试用户" })
}, 3000)
`

**影响**: 生产环境中用户会在 3 秒后自动变成已登录状态

这是本地调试用的模拟登录代码，不应进入版本控制。

**修复**: 删除这段 setTimeout。

---

## 中等问题

### 4. request.ts 中 responseURL 用法不可靠

**文件**: src/request.ts

`	ypescript
!response.request.responseURL.includes("user/get/login")
`

esponse.request.responseURL 不是 axios 公开的 API。在浏览器中该属性存在于底层的 XMLHttpRequest 对象上，但在 Node 或测试环境下 esponse.request 的结构不同，可能导致访问异常。

**修复**: 推荐做法 — 在请求拦截器中为标记类请求（如 /user/get/login）添加自定义属性，在响应拦截器检查该标记，而非依赖 xhr 内部属性。

---

## 小问题

### 5. HomePage.vue 空样式块

**文件**: src/pages/HomePage.vue

`css
#homePage {
}
`

空 CSS 规则块，无实际声明，可以直接移除。

---

### 6. openapi.config.js 缺少异步处理

**文件**: openapi.config.js

generateService() 返回 Promise，但脚本未 wait。
pm run openapi 直接用 
ode openapi.config.js 执行，如果生成尚未完成进程就退出，可能导致结果不完整。

**修复**: 使用 async IIFE 包装。

---

## 良好的方面

- 项目结构清晰，pi/、stores/、outer/、layouts/ 分层合理
- 使用 ue-router 嵌套路由结合 BasicLayout，布局复用性好
- equest.ts 拦截器中处理 401 未登录跳转，用户引导逻辑正确
- ESLint、Prettier、TypeScript 配置齐全，代码规范有保障

---

## 提交前检查清单

- [ ] 重新 git add 四个空文件，更新暂存区
- [ ] 删除 src/stores/counter.ts
- [ ] 删除 GlobalHeader 中的 setTimeout 测试代码
- [ ] 可选：修复 request.ts 的 esponseURL 访问方式
- [ ] 可选：移除 HomePage.vue 空样式块
- [ ] 可选：为 openapi.config.js 添加异步处理
