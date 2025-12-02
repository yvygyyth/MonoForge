import { z } from 'zod'
import { idSchema, paginationSchema, timeRangeSchema } from '../common'

/**
 * 前端入参的 Zod Schema 和类型
 * 用于验证客户端发送的请求数据
 */

// 登录请求 Schema
export const LoginRequestSchema = z.object({
    account: z.string().min(1, '账户名不能为空'),
    password: z.string().min(1, '密码不能为空')
})

// 登录路由验证 Schema（用于 POST /login）
export const LoginRouteSchema = z.object({
    body: LoginRequestSchema
})

// 创建用户请求 Schema
export const CreateUserRequestSchema = z.object({
    account: z.string().min(3).max(50, '账户名长度必须在3-50字符之间'),
    password: z.string().min(6).max(100, '密码长度必须在6-100字符之间'),
    nickname: z.string().min(1).max(50).optional(),
    roleIds: z.array(z.number()).default([]).optional()
})

// 创建用户路由验证 Schema（用于 POST /create）
export const CreateUserRouteSchema = z.object({
    body: CreateUserRequestSchema
})

// 更新用户请求 Schema
export const UpdateUserRequestSchema = z
    .object({
        account: z.string().min(3).max(50).optional(),
        password: z.string().min(6).max(100).optional(),
        nickname: z.string().min(1).max(50).nullable().optional(),
        roleIds: z.array(z.number()).optional()
    })
    .refine(
        (data) => {
            // 至少要提供一个字段进行更新
            const hasAtLeastOneField = Object.keys(data).some((key) => data[key as keyof typeof data] !== undefined)
            return hasAtLeastOneField
        },
        {
            message: '至少需要提供一个字段进行更新',
            path: []
        }
    )

// 更新用户路由验证 Schema（用于 PUT /:id）
export const UpdateUserRouteSchema = z.object({
    params: z.object({ id: idSchema }),
    body: UpdateUserRequestSchema
})

// 修改密码请求 Schema
export const ChangePasswordRequestSchema = z.object({
    oldPassword: z.string().min(1, '原密码不能为空'),
    newPassword: z.string().min(6).max(100, '新密码长度必须在6-100字符之间')
})

// 修改密码路由验证 Schema（用于 PUT /change-password）
export const ChangePasswordRouteSchema = z.object({
    body: ChangePasswordRequestSchema
})

// 查询用户请求 Schema
export const QueryUsersRequestSchema = z.object({
    account: z.string().optional(),
    nickname: z.string().optional(),
    timeRange: timeRangeSchema,
    ...paginationSchema.shape
})

// 查询用户路由验证 Schema（用于 POST /query）
export const QueryUsersRouteSchema = z.object({
    body: QueryUsersRequestSchema
})

// 设置用户角色请求 Schema
export const SetUserRolesRequestSchema = z.object({
    roles: z.array(z.number()).min(0, '角色ID数组不能为空')
})

// 设置用户角色路由验证 Schema（用于 PUT /:id/roles）
export const SetUserRolesRouteSchema = z.object({
    params: z.object({ id: idSchema }),
    body: SetUserRolesRequestSchema
})

// 获取用户请求 Schema
export const GetUserRequestSchema = z.object({
    params: z.object({ id: idSchema })
})

// 从 Schema 推断类型
export type LoginRequest = z.infer<typeof LoginRequestSchema>
export type CreateUserRequest = z.infer<typeof CreateUserRequestSchema>
export type UpdateUserRequest = z.infer<typeof UpdateUserRequestSchema>
export type ChangePasswordRequest = z.infer<typeof ChangePasswordRequestSchema>
export type QueryUsersRequest = z.infer<typeof QueryUsersRequestSchema>
export type SetUserRolesRequest = z.infer<typeof SetUserRolesRequestSchema>
