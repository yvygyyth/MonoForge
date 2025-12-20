import { z } from 'zod'

/**
 * 后端返回给前端的 Zod Schema 和类型定义
 * 这些 Schema 用于生成 OpenAPI 文档，类型通过 z.infer 从 Schema 生成
 * 注意：数据库返回的数据已经是类型安全的，这些 Schema 仅用于 API 文档生成
 */

// 网站配置响应 Schema（简化版，只包含 id, key, value，用于获取所有配置和更新）
export const SiteConfigResponseSchema = z.object({
    id: z.number(),
    key: z.string(),
    value: z.string() // JSON字符串
})

// 网站配置响应 Schema（完整版，包含动态表单配置，用于分页获取）
export const SiteConfigWithFormResponseSchema = z.object({
    id: z.number(),
    key: z.string(),
    value: z.string(), // JSON字符串
    description: z.string().nullable().optional(),
    form_config: z.string(), // 动态表单配置，JSON字符串（必填）
    created_at: z.number(),
    updated_at: z.number()
})

// 从 Schema 推断类型
export type SiteConfigResponse = z.infer<typeof SiteConfigResponseSchema>
export type SiteConfigWithFormResponse = z.infer<typeof SiteConfigWithFormResponseSchema>
