import { z } from 'zod'
import { UserEnabledStatus } from './enums'
/**
 * 后端返回给前端的 Zod Schema 和类型定义
 * 这些 Schema 用于生成 OpenAPI 文档，类型通过 z.infer 从 Schema 生成
 */

// 用户完整响应 Schema（包含账户、用户信息和角色信息）
export const UserResponseSchema = z.object({
    id: z.number(),
    account: z.string(),
    email: z.string().nullable(),
    phone: z.string().nullable(),
    is_enabled: z.nativeEnum(UserEnabledStatus),
    user_info: z.object({
        nickname: z.string(),
        updated_at: z.number()
    }),
    roleIds: z.array(z.number()).optional(),
    created_at: z.number()
})

// 用户信息响应 Schema（用于选择器）
export const UserInfoResponseSchema = z.object({
    user_id: z.number(),
    nickname: z.string()
})

// 登录响应 Schema
export const LoginResponseSchema = z.object({
    token: z.string()
})

// 从 Schema 推断类型
export type UserResponse = z.infer<typeof UserResponseSchema>
export type UserInfoResponse = z.infer<typeof UserInfoResponseSchema>
export type LoginResponse = z.infer<typeof LoginResponseSchema>
