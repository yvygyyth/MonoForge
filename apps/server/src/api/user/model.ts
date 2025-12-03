import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { z } from 'zod'

import { commonValidations } from '@/common/utils/commonValidation'

extendZodWithOpenApi(z)

// 账户表模型
export type Account = z.infer<typeof AccountSchema>
export const AccountSchema = z.object({
    id: z.number(),
    uuid: z.string(),
    account: z.string(),
    created_at: z.number()
})

// 用户信息表模型
export type UserInfo = z.infer<typeof UserInfoSchema>
export const UserInfoSchema = z.object({
    id: z.number(),
    user_id: z.number(),
    password_hash: z.string(),
    nickname: z.string().nullable().optional(),
    last_login: z.number().nullable().optional(),
    created_at: z.number()
})

// 用户角色关系表模型
export type UserRole = z.infer<typeof UserRoleSchema>
export const UserRoleSchema = z.object({
    id: z.number(),
    user_id: z.number(),
    role_id: z.number()
})

// 完整用户信息（包含账户和用户信息）
export type User = z.infer<typeof UserSchema>
export const UserSchema = z.object({
    id: z.number(),
    uuid: z.string(),
    account: z.string(),
    password_hash: z.string(),
    nickname: z.string().nullable().optional(),
    last_login: z.number().nullable().optional(),
    created_at: z.number().optional(),
    roleIds: z.array(z.number()).optional() // 用户拥有的角色ID数组
})

// 简化用户信息（仅包含账户表和用户信息表，不包含角色）
export type SimpleUser = z.infer<typeof SimpleUserSchema>
export const SimpleUserSchema = z.object({
    id: z.number(),
    uuid: z.string(),
    account: z.string(),
    password_hash: z.string(),
    nickname: z.string().nullable().optional(),
    last_login: z.number().nullable().optional(),
    created_at: z.number().optional()
})

// Input Validation for 'GET users/:id' endpoint
export const GetUserSchema = z.object({
    params: z.object({ id: commonValidations.id })
})

export const LoginSchema = z.object({
    body: z.object({
        account: z.string().min(1),
        password: z.string().min(1)
    })
})

export type LoginSchemaParams = z.infer<typeof LoginSchema.shape.body>

export const LoginResponseSchema = z.object({
    token: z.string()
})

// 创建用户验证模式 - account和password必填，nickname和roleIds可选
export const CreateUserSchema = z.object({
    body: z.object({
        account: z.string().min(3).max(50).describe('用户账户名（必填）'),
        password: z.string().min(6).max(100).describe('用户密码（必填）'),
        nickname: z.string().min(1).max(50).optional().describe('用户昵称（可选）'),
        roleIds: z.array(z.number()).default([]).describe('用户角色ID数组（可选，默认空数组）')
    })
})

export type CreateUserParams = {
    account: string
    password: string
    nickname?: string
    roleIds?: number[]
}

// 更新用户验证模式 - 所有字段都是可选的，但至少要提供一个字段
export const UpdateUserSchema = z.object({
    params: z.object({ id: commonValidations.id }),
    body: z
        .object({
            account: z.string().min(3).max(50).optional().describe('新的用户账户名（可选）'),
            password: z.string().min(6).max(100).optional().describe('新的用户密码（可选）'),
            nickname: z.string().min(1).max(50).optional().nullable().describe('新的用户昵称（可选，null表示清空）'),
            roleIds: z.array(z.number()).optional().describe('新的用户角色ID数组（可选）')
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
})

export type UpdateUserParams = z.infer<typeof UpdateUserSchema.shape.body>

// Repository层使用的创建用户类型 - 明确创建时的必填和可选字段
export type CreateUserRepositoryParams = {
    uuid: string // 必填：雪花ID（字符串）
    account: string // 必填：账户名
    password_hash: string // 必填：哈希后的密码
    nickname?: string | null // 可选：昵称
    roleIds?: number[] // 可选：角色ID数组
}

// Repository层使用的更新用户类型 - 包含用户ID，其他字段都是可选的
export type UpdateUserRepositoryParams = {
    id: number // 必填：用户ID
    account?: string // 可选：新账户名
    password_hash?: string // 可选：新的哈希密码
    nickname?: string | null // 可选：新昵称（null表示清空）
    roleIds?: number[] // 可选：新角色ID数组
}

// 修改密码验证模式
export const ChangePasswordSchema = z.object({
    params: z.object({ id: commonValidations.id }),
    body: z.object({
        oldPassword: z.string().min(1),
        newPassword: z.string().min(6).max(100)
    })
})

export type ChangePasswordParams = z.infer<typeof ChangePasswordSchema.shape.body>

// 修改当前用户密码验证模式（通过token获取用户ID）
export const ChangeMyPasswordSchema = z.object({
    body: z.object({
        oldPassword: z.string().min(1),
        newPassword: z.string().min(6).max(100)
    })
})

export type ChangeMyPasswordParams = z.infer<typeof ChangeMyPasswordSchema.shape.body>

// 用户查询验证模式（POST请求body）
export const QueryUsersSchema = z.object({
    body: z.object({
        account: z.string().optional(),
        nickname: z.string().optional(),
        timeRange: commonValidations.timeRanges,
        ...commonValidations.pagination.shape
    })
})

export type QueryUsersParams = z.infer<typeof QueryUsersSchema.shape.body>

// 设置用户角色验证模式
export const SetUserRolesSchema = z.object({
    params: z.object({ id: commonValidations.id }),
    body: z.object({
        roles: z.array(z.number()).describe('角色ID数组')
    })
})

export type SetUserRolesParams = z.infer<typeof SetUserRolesSchema.shape.body>
