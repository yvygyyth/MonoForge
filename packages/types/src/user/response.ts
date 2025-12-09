import { z } from 'zod'

/**
 * 后端返回给前端的 Zod Schema 和类型定义
 * 这些 Schema 用于生成 OpenAPI 文档，类型通过 z.infer 从 Schema 生成
 */

// 用户完整响应 Schema（包含账户、用户信息和角色信息）
export const UserResponseSchema = z.object({
    id: z.number(),
    uuid: z.string(),
    account: z.string(),
    nickname: z.string(),
    is_enabled: z.number(),
    last_login: z.number().nullable(),
    created_at: z.number(),
    roleIds: z.array(z.number()).optional()
})

// 用户信息响应 Schema（只包含 user_info 表字段）
export const UserInfoResponseSchema = z.object({
    id: z.number(),
    user_id: z.number(),
    nickname: z.string().nullable(),
    last_login: z.number().nullable(),
    created_at: z.number()
})

// 登录响应 Schema
export const LoginResponseSchema = z.object({
    token: z.string()
})

// 从 Schema 推断类型
export type UserResponse = z.infer<typeof UserResponseSchema>
export type UserInfoResponse = z.infer<typeof UserInfoResponseSchema>
export type LoginResponse = z.infer<typeof LoginResponseSchema>
