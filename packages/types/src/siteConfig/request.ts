import { z } from 'zod'
import { idParamSchema, paginationSchema } from '../common'

/**
 * 前端入参的 Zod Schema 和类型
 * 用于验证客户端发送的请求数据
 */

// 网站配置创建请求 Schema
export const CreateSiteConfigRequestSchema = z.object({
    key: z.string().min(1).max(100),
    value: z.string(), // JSON字符串
    description: z.string().max(500).nullable().optional(),
    form_config: z.string() // 动态表单配置，JSON字符串（必填）
})

// 网站配置更新请求 Schema（后台只能修改value字段）
export const UpdateSiteConfigRequestSchema = z.object({
    id: z.number(),
    value: z.string() // JSON字符串（必填，需要符合对应配置类型）
})

// 网站配置创建路由验证 Schema（用于 POST /）
export const CreateSiteConfigRouteSchema = z.object({
    body: CreateSiteConfigRequestSchema
})

// 网站配置更新路由验证 Schema（用于 PUT /:id）
// 后台只能修改value字段，key、description、form_config由服务端管理
export const UpdateSiteConfigRouteSchema = z.object({
    params: z.object({ id: idParamSchema }),
    body: z.object({
        value: z.string() // JSON字符串（必填，需要符合对应配置类型）
    })
})

// 网站配置通过key更新请求 Schema（后台只能修改value字段）
export const UpdateSiteConfigByKeyRequestSchema = z.object({
    key: z.string().min(1),
    value: z.string() // JSON字符串（必填，需要符合对应配置类型）
})

// 网站配置通过key更新路由验证 Schema（用于 PUT /key/:key）
// 后台只能修改value字段，key、description、form_config由服务端管理
export const UpdateSiteConfigByKeyRouteSchema = z.object({
    params: z.object({ key: z.string().min(1) }),
    body: z.object({
        value: z.string() // JSON字符串（必填，需要符合对应配置类型）
    })
})

// 获取单个配置项请求 Schema
export const GetSiteConfigRequestSchema = z.object({
    params: z.object({ id: idParamSchema })
})

// 根据key获取配置项请求 Schema
export const GetSiteConfigByKeyRequestSchema = z.object({
    params: z.object({ key: z.string().min(1) })
})

// 根据多个key获取配置项请求 Schema
export const GetSiteConfigsByKeysRequestSchema = z.object({
    body: z.object({
        keys: z.array(z.string().min(1))
    })
})

// 分页获取配置项请求 Schema
export const QuerySiteConfigsRequestSchema = z.object({
    body: z.object({
        keyword: z.string().optional(), // 关键词搜索（key和description）
        ...paginationSchema.shape
    })
})

// 批量创建或更新配置项请求 Schema
export const UpsertSiteConfigsRequestSchema = z.object({
    body: z.object({
        configs: z.array(CreateSiteConfigRequestSchema)
    })
})

// 从 Schema 推断类型
export type CreateSiteConfigRequest = z.infer<typeof CreateSiteConfigRequestSchema>
export type UpdateSiteConfigRequest = z.infer<typeof UpdateSiteConfigRequestSchema>
export type UpdateSiteConfigByKeyRequest = z.infer<typeof UpdateSiteConfigByKeyRequestSchema>
export type QuerySiteConfigsRequest = z.infer<typeof QuerySiteConfigsRequestSchema.shape.body>
export type GetSiteConfigsByKeysRequest = z.infer<typeof GetSiteConfigsByKeysRequestSchema.shape.body>
export type UpsertSiteConfigsRequest = z.infer<typeof UpsertSiteConfigsRequestSchema.shape.body>
