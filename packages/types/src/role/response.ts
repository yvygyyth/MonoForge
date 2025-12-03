import { z } from 'zod'

/**
 * 后端返回给前端的 Zod Schema 和类型定义
 * 这些 Schema 用于生成 OpenAPI 文档，类型通过 z.infer 从 Schema 生成
 * 注意：数据库返回的数据已经是类型安全的，这些 Schema 仅用于 API 文档生成
 */

// 角色基础响应 Schema
export const RoleResponseSchema = z.object({
    id: z.number(),
    name: z.string(),
    description: z.string().nullable().optional(),
    created_at: z.number()
})

// 带权限列表的角色响应 Schema
export const RoleWithPermissionsResponseSchema = RoleResponseSchema.extend({
    permissionIds: z.array(z.number()).optional() // 角色拥有的权限ID列表
})

// 从 Schema 推断类型
export type RoleResponse = z.infer<typeof RoleResponseSchema>
export type RoleWithPermissionsResponse = z.infer<typeof RoleWithPermissionsResponseSchema>

