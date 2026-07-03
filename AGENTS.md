# AGENTS.md

This file provides guidance to Codex (Codex.ai/code) when working with this repository.

## 项目概况

yu-picture-backend — 图片管理后端服务。当前刚完成脚手架搭建，仅有 health 检查接口，正在逐步扩展业务模块。

## 技术栈

| 类别 | 选型 | 用途 |
|------|------|------|
| 运行时 | Java 8 | 长期支持版本 |
| 框架 | Spring Boot 2.7.6 | IoC / AOP / Web |
| ORM | MyBatis-Plus 3.5.9 | 数据库访问，增强 Mapper |
| 数据库 | MySQL 8（库 `yu_picture`，端口 3306） | 主存储 |
| 接口文档 | Knife4j 4.4.0（OpenAPI 2 / Swagger） | `http://localhost:8123/api/doc.html` |
| 工具库 | Hutool 5.8.26 | 常用工具集 |
| 样板代码 | Lombok | `@Data`、`@Slf4j` 等 |

数据库密码 `123456` 仅为**本地开发默认值**，严禁写入生产配置。

## 常用命令

```bash
# 启动服务（端口 8123，前缀 /api）
mvn spring-boot:run

# 运行测试
mvn test

# 跳过测试打包（jar 生成到 target/）
mvn clean package -DskipTests

# 清理构建产物
mvn clean
```

应用启动后访问 `http://localhost:8123/api/doc.html` 查看 Knife4j 接口文档。

## 项目结构

```
src/main/java/com/yupi/yupicturebackend/
├── YuPictureBackendApplication.java  # 启动类（@SpringBootApplication、@MapperScan）
├── common/                           # 通用层
│   ├── BaseResponse.java             # 统一响应 {code, data, message}
│   ├── ResultUtils.java              # success / error 工厂
│   ├── PageRequest.java              # 分页参数（current, pageSize, sortField, sortOrder）
│   └── DeleteRequest.java            # 删除请求（id）
├── config/
│   └── CorsConfig.java               # 全局 CORS（所有 origin + allowCredentials）
├── controller/
│   └── MainController.java           # 当前仅有 GET /api/health
├── exception/
│   ├── ErrorCode.java                # 错误码枚举
│   ├── BusinessException.java        # 业务异常
│   ├── ThrowUtils.java               # throwIf 条件抛异常
│   └── GlobalExceptionHandler.java   # @RestControllerAdvice 全局兜底
└── mapper/                           # MyBatis-Plus Mapper 接口（空目录，业务模块扩展位置）

src/main/resources/
├── application.yml                   # 数据源、MyBatis-Plus、Knife4j 配置
└── static/index.html                 # 静态欢迎页（待改造）

src/test/java/.../YuPictureBackendApplicationTests.java  # 启动冒烟测试
```

## 架构约定

### 统一响应

所有 Controller 返回 `BaseResponse<T>`：

```java
// 成功
return ResultUtils.success(data);

// 失败（用枚举）
return ResultUtils.error(ErrorCode.PARAMS_ERROR);

// 失败（枚举 + 自定义消息）
return ResultUtils.error(ErrorCode.PARAMS_ERROR, "具体原因");
```

HTTP 状态码始终为 200，通过 `code` 字段区分业务结果。

### 异常处理

业务校验失败**不要手动 throw + GlobalExceptionHandler 的全局兜底无法识别**，统一用 `ThrowUtils`：

```java
ThrowUtils.throwIf(user == null, ErrorCode.NOT_LOGIN_ERROR);
ThrowUtils.throwIf(user == null, ErrorCode.PARAMS_ERROR, "用户名为空");
```

`GlobalExceptionHandler` 兜底的是：
- `BusinessException` → 返回 `errorCode.getCode()` + 异常消息
- `RuntimeException` → 返回 `SYSTEM_ERROR(50000)` + "系统错误"

错误码定义在 `ErrorCode` 枚举，按需扩展，不要硬编码数字。

### 数据库约定

- MyBatis-Plus 配置 `map-underscore-to-camel-case: false`（**关闭**下划线转驼峰），字段和列名按实际命名匹配。
- 逻辑删除：全局 `isDelete` 字段，1=已删，0=未删。实体需要添加 `@TableLogic` 注解字段。
- 开发日志：`StdOutImpl` 输出到控制台，**生产环境关闭**。

### 接口约定

- 所有接口前缀 `/api`（`spring.servlet.context-path`）
- Knife4j 扫描 `com.yupi.yupicturebackend.controller` 包，新增 Controller 无需额外配置
- `request`/`response` VO 命名建议以 `Request`/`Response` 结尾

## 编码规范

- **类/组件**：PascalCase（`UserController`）
- **变量/方法**：camelCase（`getUserById`）
- **常量**：UPPER_SNAKE_CASE（`MAX_RETRY_COUNT`）
- 包名小写无下划线，与目录名一致
- 函数单一职责，参数 ≤4 个，超 4 个改对象传参
- 函数行数 ≤80，单文件 ≤500 行
- 禁止 `e.printStackTrace()`，用 `log.error(...)` 记录
- catch 必须记录日志或重新抛出，不吞异常

## 注意事项

- 本项目使用自己的 `.git` 仓库，commit/push 前先确认 cwd 在本目录下
- 不要提交 `target/`、`.idea/`、测试随机生成的临时文件
- 涉及 `.env`、MySQL 密码、JWT secret 等敏感信息一律通过环境变量或外部配置注入，不要硬编码在 `application.yml` 中
