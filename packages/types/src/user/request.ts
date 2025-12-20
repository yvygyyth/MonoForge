import { z } from 'zod'
import { idParamSchema, paginationSchema, timeRangeSchema } from '../common'
import { UserEnabledStatus } from './enums'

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
    email: z.string().email().optional().nullable(),
    phone: z.string().optional().nullable(),
    nickname: z.string().min(1).max(50),
    is_enabled: z.nativeEnum(UserEnabledStatus),
    roleIds: z.array(z.number()).optional()
})

// 创建用户路由验证 Schema（用于 POST /create）
export const CreateUserRouteSchema = z.object({
    body: CreateUserRequestSchema
})

// 更新用户请求 Schema
export const UpdateUserRequestSchema = CreateUserRequestSchema.omit({ roleIds: true, password: true }).extend({
    id: z.number()
})

// 更新用户路由验证 Schema（用于 PUT /:id）
export const UpdateUserRouteSchema = z.object({
    params: z.object({ id: idParamSchema }),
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

// 根据ID修改密码请求 Schema（仅需新密码，用于管理员重置）
export const ChangePasswordByIdRequestSchema = z.object({
    newPassword: z.string().min(6).max(100, '新密码长度必须在6-100字符之间')
})

// 根据ID修改密码路由验证 Schema（用于 PUT /:id/change-password）
export const ChangePasswordByIdRouteSchema = z.object({
    params: z.object({ id: idParamSchema }),
    body: ChangePasswordByIdRequestSchema
})

// 查询用户请求 Schema
export const QueryUsersRequestSchema = z.object({
    account: z.string().optional(),
    nickname: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
    timeRange: timeRangeSchema,
    ...paginationSchema.shape
})

// 查询用户路由验证 Schema（用于 POST /query）
export const QueryUsersRouteSchema = z.object({
    body: QueryUsersRequestSchema
})

// 设置用户角色请求 Schema
export const SetUserRolesRequestSchema = z.object({
    roleIds: z.array(z.number()).optional()
})

// 设置用户角色路由验证 Schema（用于 PUT /:id/roles）
export const SetUserRolesRouteSchema = z.object({
    params: z.object({ id: idParamSchema }),
    body: SetUserRolesRequestSchema
})

// 获取用户请求 Schema
export const GetUserRequestSchema = z.object({
    params: z.object({ id: idParamSchema })
})

// 更新当前用户信息请求 Schema（不需要id，id从token获取）
export const UpdateMyInfoRequestSchema = CreateUserRequestSchema.omit({
    roleIds: true,
    password: true,
    is_enabled: true
})

// 更新当前用户信息路由验证 Schema（用于 PUT /my-user）
export const UpdateMyInfoRouteSchema = z.object({
    body: UpdateMyInfoRequestSchema
})

// 从 Schema 推断类型
export type LoginRequest = z.infer<typeof LoginRequestSchema>
export type CreateUserRequest = z.infer<typeof CreateUserRequestSchema>
export type UpdateUserRequest = z.infer<typeof UpdateUserRequestSchema>
export type ChangePasswordRequest = z.infer<typeof ChangePasswordRequestSchema>
export type ChangePasswordByIdRequest = z.infer<typeof ChangePasswordByIdRequestSchema>
export type QueryUsersRequest = z.infer<typeof QueryUsersRequestSchema>
export type SetUserRolesRequest = z.infer<typeof SetUserRolesRequestSchema>
export type UpdateMyInfoRequest = z.infer<typeof UpdateMyInfoRequestSchema>
