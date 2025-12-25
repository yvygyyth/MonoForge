import { z } from 'zod'
import { paginationSchema } from '../common'

/**
 * 前端入参的 Zod Schema 和类型
 * 用于验证客户端发送的请求数据
 */

// 网站配置通过key更新请求 Schema（后台只能修改value字段）
export const UpdateSiteConfigByKeyRequestSchema = z.object({
    key: z.string().min(1),
    value: z.unknown() // 对象（必填，需要符合对应配置类型），服务端会自动序列化为JSON字符串
})

// 网站配置通过key更新路由验证 Schema（用于 PUT /key/:key）
// 后台只能修改value字段，key、description、form_config由服务端管理
// body 直接是配置值（可以是任何类型：对象、字符串等），服务端会进行校验和序列化
export const UpdateSiteConfigByKeyRouteSchema = z.object({
    params: z.object({ key: z.string().min(1) }),
    body: z.unknown() // body 直接是配置值，可以是任何类型，包括对象
})

// 分页获取配置项请求 Schema
export const QuerySiteConfigsRequestSchema = z.object({
    body: z.object({
        keyword: z.string().optional(), // 关键词搜索（key和description）
        ...paginationSchema.shape
    })
})

// 从 Schema 推断类型
export type UpdateSiteConfigByKeyRequest = z.infer<typeof UpdateSiteConfigByKeyRequestSchema>
export type QuerySiteConfigsRequest = z.infer<typeof QuerySiteConfigsRequestSchema.shape.body>
