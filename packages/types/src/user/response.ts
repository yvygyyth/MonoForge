import { z } from 'zod'

/**
 * 后端返回给前端的 Zod Schema 和类型定义
 * 这些 Schema 用于生成 OpenAPI 文档，类型通过 z.infer 从 Schema 生成
 */

// 用户基础响应 Schema（包含账户和用户信息，不包含角色）
export const SimpleUserResponseSchema = z.object({
    id: z.number(),
    uuid: z.string(),
    account: z.string(),
    password_hash: z.string(),
    nickname: z.string().nullable().optional(),
    last_login: z.number().nullable().optional(),
    created_at: z.number().optional()
})

// 用户完整响应 Schema（包含角色信息）
export const UserResponseSchema = SimpleUserResponseSchema.extend({
    roleIds: z.array(z.number()).optional()
})

// 登录响应 Schema
export const LoginResponseSchema = z.object({
    token: z.string()
})

// 从 Schema 推断类型
export type SimpleUserResponse = z.infer<typeof SimpleUserResponseSchema>
export type UserResponse = z.infer<typeof UserResponseSchema>
export type LoginResponse = z.infer<typeof LoginResponseSchema>
