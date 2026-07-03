# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with this repository.

## 项目概况

yu-picture-backend — 图片管理后端服务。当前刚完成脚手架搭建，仅有 health 检查接口，正在逐步扩展业务模块。

## 技术栈

| 类别 | 选型 | 用途 |
|------|------|------|
| 运行时 | Java 8 | 长期支持版本 |
| 框架 | Spring Boot 2.7.6 | IoC / AOP / Web |
| ORM | MyBatis-Plus 3.5.3.1 | 数据库访问，增强 Mapper（Java 8 兼容，分页插件内置） |
| 数据库 | MySQL 8（库 `yu_picture`，端口 3306） | 主存储 |
| 接口文档 | Knife4j 4.4.0（OpenAPI 2 / Swagger） | `http://localhost:8123/api/doc.html` |
| 工具库 | Hutool 5.8.26 | 常用工具集 |
| 样板代码 | Lombok | `@Data`、`@Slf4j` 等 |

数据库密码 `123456` 仅为**本地开发默认值**，严禁写入生产配置。

## 常用命令

```bash
# 启动服务（端口 8123，前缀 /api）
mvn spring-boot:run

# 运行全部测试
mvn test

# 运行单个测试类
mvn test -Dtest=YuPictureBackendApplicationTests

# 运行单个测试方法
mvn test -Dtest=YuPictureBackendApplicationTests#contextLoads

# 跳过测试打包（jar 生成到 target/）
mvn clean package -DskipTests

# 清理构建产物
mvn clean
```

应用启动后访问 `http://localhost:8123/api/doc.html` 查看 Knife4j 接口文档。

## 项目结构

```
src/main/java/com/yupi/yupicturebackend/
├── YuPictureBackendApplication.java  # 启动类（@SpringBootApplication、@MapperScan、@EnableAspectJAutoProxy）
├── common/                           # 通用层
│   ├── BaseResponse.java             # 统一响应 {code, data, message}
│   ├── ResultUtils.java              # success / error 工厂
│   ├── PageRequest.java              # 分页参数（current, pageSize, sortField, sortOrder）
│   └── DeleteRequest.java            # 删除请求（id）
├── config/
│   ├── CorsConfig.java               # 全局 CORS（所有 origin + allowCredentials）
│   └── MybatisPlusConfig.java        # 分页插件（PaginationInnerInterceptor）
├── controller/
│   ├── MainController.java           # GET /api/health
│   └── UserController.java           # 用户模块接口（注册/登录/注销/获取当前用户/管理员分页查询）
├── exception/
│   ├── ErrorCode.java                # 错误码枚举
│   ├── BusinessException.java        # 业务异常（携带 code）
│   ├── ThrowUtils.java               # throwIf 条件抛异常
│   └── GlobalExceptionHandler.java   # @RestControllerAdvice 全局兜底
├── context/
│   └── LoginUserContext.java         # 当前登录用户上下文（HttpSession 存取用户 id）
├── mapper/
│   └── UserMapper.java               # extends BaseMapper<User>（XML 中无自定义 SQL）
├── model/
│   ├── dto/
│   │   ├── UserLoginRequest.java     # 登录请求 VO
│   │   ├── UserRegisterRequest.java  # 注册请求 VO
│   │   └── UserVO.java               # 返回前端的用户信息（不含密码）
│   ├── entity/
│   │   └── User.java                 # 用户实体（@TableName、@TableLogic、@TableId(ASSIGN_ID)）
│   └── enums/
│       └── UserRoleEnum.java         # 用户角色枚举（user/admin）
└── service/
    ├── UserService.java              # extends IService<User>
    └── impl/
        └── UserServiceImpl.java      # extends ServiceImpl<UserMapper, User>

src/main/resources/
├── application.yml                   # 数据源、MyBatis-Plus、Knife4j 配置
├── mapper/
│   └── UserMapper.xml                # 仅含 resultMap + Base_Column_List（BaseMapper 已覆盖 CRUD）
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
- 时间字段自动填充：实体中 `createTime`/`updateTime`/`editTime` 默认**没有** `@TableField(fill = ...)` 注解，需手动赋值。如需自动填充，加注解并实现 `MetaObjectHandler`。
- 主键策略：`@TableId(type = IdType.ASSIGN_ID)`，使用雪花算法生成 Long 型 ID，数据库列不设 `auto_increment`。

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
- 项目开发过程中遇到的每个问题（表现、原因、解决步骤）都要汇总记录到根目录的 `项目遇到的问题和解决方案.md` 中，按既定格式追加
- 本地开发 MySQL 连接已关闭 SSL（`useSSL=false&allowPublicKeyRetrieval=true`），**上线前必须改回 SSL**
- 启动类开了 `@EnableAspectJAutoProxy(exposeProxy = true)`，支持 AopContext.currentProxy() 调用，新增 AOP 切面时注意利用此特性解决自调用问题
