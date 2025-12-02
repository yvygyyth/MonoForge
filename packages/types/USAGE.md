# 使用指南

## 在 apps/server 中使用

### 1. 安装依赖

在 `apps/server/package.json` 中添加：

```json
{
    "dependencies": {
        "@zjasjs/types": "workspace:*"
    }
}
```

然后运行：
```bash
pnpm install
```

### 2. 使用方式

#### 方式一：使用打包后的文件（生产环境推荐）

```typescript
// apps/server/src/api/user/controller.ts
import { ServiceResponse } from '@zjasjs/types'
import { Request, Response } from 'express'

export async function createUser(req: Request, res: Response) {
    try {
        // 创建用户逻辑...
        const newUser = await userService.create(req.body)
        
        const response = ServiceResponse.success('用户创建成功', newUser)
        return res.status(response.code).json(response)
    } catch (error) {
        const response = ServiceResponse.failure('用户创建失败', null)
        return res.status(response.code).json(response)
    }
}
```

#### 方式二：直接引用源文件（开发时，无需打包）

```typescript
// 直接引用源文件，TypeScript 会直接编译
import { ServiceResponse } from '@zjasjs/types/src/serviceResponse'
```

### 3. 开发工作流

#### 自动打包（监听模式）

在 `packages/types` 目录下运行：

```bash
pnpm dev
```

这会监听文件变化并自动重新打包。

#### 手动构建

```bash
cd packages/types
pnpm build
```

### 4. 在 Express 中间件中使用

```typescript
// apps/server/src/common/utils/httpHandlers.ts
import { ServiceResponse } from '@zjasjs/types'
import { Request, Response, NextFunction } from 'express'
import { ZodError, ZodSchema } from 'zod'
import { StatusCodes } from 'http-status-codes'

export const validateRequest = (schema: ZodSchema) => 
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            await schema.parseAsync({
                body: req.body,
                query: req.query,
                params: req.params,
                headers: req.headers
            })
            next()
        } catch (err) {
            const errors = (err as ZodError).errors.map((e) => {
                const fieldPath = e.path.length > 0 ? e.path.join('.') : 'root'
                return `${fieldPath}: ${e.message}`
            })

            const errorMessage =
                errors.length === 1
                    ? `Invalid input: ${errors[0]}`
                    : `Invalid input (${errors.length} errors): ${errors.join('; ')}`

            const response = ServiceResponse.failure(errorMessage, null, StatusCodes.BAD_REQUEST)
            res.status(response.code).send(response)
        }
    }
```

### 5. 在 OpenAPI 文档生成中使用

```typescript
// apps/server/src/api-docs/openAPIResponseBuilders.ts
import { ServiceResponseSchema } from '@zjasjs/types'
import { StatusCodes } from 'http-status-codes'
import type { z } from 'zod'

export function createApiResponse(
    schema: z.ZodTypeAny,
    description: string,
    statusCode = StatusCodes.OK
) {
    return {
        [statusCode]: {
            description,
            content: {
                'application/json': {
                    schema: ServiceResponseSchema(schema)
                }
            }
        }
    }
}
```

### 6. 类型导出

所有类型都可以从主入口导入：

```typescript
import {
    ApiResponse,
    ServiceResponse,
    ServiceResponseSchema
} from '@zjasjs/types'
```
