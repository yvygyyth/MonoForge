# @zjasjs/types

共享类型定义和 Zod Schema 包

## 安装

在 monorepo 的其他包中引用：

```json
{
    "dependencies": {
        "@zjasjs/types": "workspace:*"
    }
}
```

## 使用方式

### 方式一：使用打包后的文件（推荐）

```typescript
import { ApiResponse, ServiceResponse, ServiceResponseSchema } from '@zjasjs/types'

// 使用类型
const response: ApiResponse<User> = {
    code: 200,
    msg: 'Success',
    data: userData
}

// 使用 ServiceResponse 类
const successResponse = ServiceResponse.success('操作成功', userData)
const failureResponse = ServiceResponse.failure('操作失败', null)

// 使用 Zod Schema 进行验证
const result = ServiceResponseSchema(UserSchema).safeParse(response)

if (result.success) {
    console.log(result.data)
} else {
    console.error(result.error)
}
```

### 方式二：直接引用源文件（开发时）

```typescript
// 直接引用源文件，无需打包
import { ServiceResponse } from '@zjasjs/types/src/serviceResponse'
```

## 开发

```bash
# 安装依赖
pnpm install

# 构建
pnpm build

# 监听模式（自动打包）
pnpm dev

# 类型检查
pnpm type-check
```

## 文件结构

```
packages/types/
├── src/
│   ├── index.ts              # 导出入口
│   └── serviceResponse.ts    # ServiceResponse 相关类型
├── dist/                     # 构建输出（自动生成）
├── package.json
├── tsconfig.json
└── tsup.config.ts
```

## 示例：ServiceResponse

`ServiceResponse` 是项目中统一使用的 API 响应格式：

- `ApiResponse<T>`: API 响应接口
- `ServiceResponse<T>`: 服务响应类，提供 `success()` 和 `failure()` 静态方法
- `ServiceResponseSchema<T>`: Zod Schema 工厂函数，用于验证和 OpenAPI 文档生成

# Monorepo 类型命名规范

在 Monorepo 项目中，为了保持前后端和服务端共享类型的一致性，同时区分公共类型和服务端私有类型，建议统一类型命名规范。本规范主要适用于每个模块都会涉及的基础类型，如入参、返回值、数据库操作类型、枚举和 Zod 校验模型。

---

## 1️⃣ 类型分类与命名规范

| 类型用途                         | 命名后缀                      | 示例                      | 说明                                           |
| -------------------------------- | ----------------------------- | ------------------------- | ---------------------------------------------- |
| **前端请求入参类型**             | `Request`                     | `CreateUserRequest`       | 前端发送给后端的数据结构                       |
| **前端响应返回类型**             | `Response`                    | `UserResponse`            | 后端返回给前端的数据结构                       |
| **数据库写入类型（服务端私有）** | `CreateInput` / `UpdateInput` | `UserCreateInput`         | 服务端用于写入数据库的数据结构                 |
| **数据库查询类型（服务端私有）** | `Db`                          | `UserDb`                  | 从数据库查询出的完整对象类型，可能包含内部字段 |
| **Zod 校验 Schema**              | `Schema`                      | `CreateUserRequestSchema` | 对应入参或返回类型的 Zod 校验模型              |
| **枚举**                         | `Enum`                        | `UserRoleEnum`            | 公共枚举类型                                   |

---

## 2️⃣ 文件组织建议

建议在 `packages/types/src/` 下按类型功能拆文件：

```
packages/types/
├─ src/
│  ├─ enums.ts        # 公共枚举
│  ├─ request.ts      # 前端请求入参类型
│  ├─ response.ts     # 后端返回响应类型
│  └─ index.ts        # 汇总导出
```

- **枚举文件 (`enums.ts`)**：放所有模块公用的枚举
- **请求文件 (`request.ts`)**：放入参类型及对应 Zod Schema
- **响应文件 (`response.ts`)**：放返回类型及对应 Zod Schema
- **index.ts**：统一导出，方便在 apps 中引用

---

## 3️⃣ 示例

### 3.1 公共入参类型（前端可见）

```ts
// packages/types/src/request.ts
import { z } from 'zod'

export const CreateUserRequestSchema = z.object({
    name: z.string(),
    age: z.number().optional()
})

export type CreateUserRequest = z.infer<typeof CreateUserRequestSchema>
```

### 3.2 公共返回类型（前端可见）

```ts
// packages/types/src/response.ts
import { z } from 'zod'

export const UserResponseSchema = z.object({
    id: z.number(),
    name: z.string(),
    age: z.number().optional()
})

export type UserResponse = z.infer<typeof UserResponseSchema>
```

### 3.3 数据库写入类型（服务端私有）

```ts
// apps/server/src/db-types.ts
export type UserCreateInput = {
    name: string
    age?: number
    passwordHash: string
}
```

### 3.4 数据库查询类型（服务端私有）

```ts
export type UserDb = UserCreateInput & {
    id: number
    createdAt: Date
    updatedAt: Date
}
```

### 3.5 公共枚举

```ts
// packages/types/src/enums.ts
export enum UserRoleEnum {
    Admin = 'admin',
    User = 'user'
}
```

---

## 4️⃣ 命名原则总结

1. **入参用 `Request` 后缀** → 前端发送给后端
2. **返回用 `Response` 后缀** → 后端返回给前端
3. **写入数据库用 `CreateInput` / `UpdateInput`** → 服务端内部
4. **从数据库取出的用 `Db` 后缀** → 服务端内部完整对象
5. **Zod schema 用 `Schema` 后缀** → 校验结构
6. **枚举用 `Enum` 后缀** → 明确类型为枚举
7. **公共类型只放前端可见类型** → 入参、返回类型和枚举
8. **私有类型只放服务端** → 数据库相关类型、内部逻辑类型

---

## 5️⃣ 使用示例

```ts
import { CreateUserRequest, UserResponse, UserRoleEnum } from '@myorg/types'

// 前端发送请求
const payload: CreateUserRequest = { name: 'Alice', age: 18 }

// 服务端从数据库读取
const userFromDb: UserDb = {
    id: 1,
    name: 'Alice',
    age: 18,
    passwordHash: 'xxx',
    createdAt: new Date(),
    updatedAt: new Date()
}

// 转换成响应返回给前端
const userResponse: UserResponse = {
    id: userFromDb.id,
    name: userFromDb.name,
    age: userFromDb.age
}
```

---

## 6️⃣ 总结

- **公共类型（前端入参、返回类型、枚举）** → 放 `packages/types`
- **服务端私有类型（数据库相关、内部逻辑）** → 放服务端项目内
- **Zod 校验模型** → 可和公共类型一起放，服务端或前端直接使用
- **命名统一** → Request / Response / CreateInput / Db / Schema / Enum

> 按此规范可以保证类型清晰、前后端边界明确、IDE 提示完善、Monorepo 管理高效。
