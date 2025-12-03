import { z } from 'zod'
import { idParamSchema, paginationSchema, timeRangeSchema } from '../common'

/**
 * 前端入参的 Zod Schema 和类型
 * 用于验证客户端发送的请求数据
 */

// 角色创建请求 Schema（客户端输入，不包含服务端自动生成的字段）
export const CreateRoleRequestSchema = z.object({
    name: z.string().min(1).max(50),
    description: z.string().max(200).nullable().optional(),
    permissionIds: z.array(z.number()).optional() // 权限ID数组
})

// 角色更新请求 Schema（客户端输入，不包含服务端自动生成的字段）
export const UpdateRoleRequestSchema = CreateRoleRequestSchema.extend({
    id: z.number()
})

// 角色创建路由验证 Schema（用于 POST /）
export const CreateRoleRouteSchema = z.object({
    body: CreateRoleRequestSchema
})

// 角色更新路由验证 Schema（用于 PUT /:id）
export const UpdateRoleRouteSchema = z.object({
    params: z.object({ id: idParamSchema }),
    body: z.object({
        name: z.string().min(1).max(50).optional(),
        description: z.string().max(200).nullable().optional(),
        permissionIds: z.array(z.number()).optional()
    })
})

// 获取单个角色请求 Schema
export const GetRoleRequestSchema = z.object({
    params: z.object({ id: idParamSchema })
})

// 获取角色权限请求 Schema
export const GetRolePermissionsRequestSchema = z.object({
    params: z.object({ roleId: idParamSchema })
})

// 分页获取角色请求 Schema
export const GetRolesPageRequestSchema = z.object({
    body: z.object({
        keyword: z.string().optional(), // 关键词搜索（name和description）
        time_range: timeRangeSchema, // [开始时间, 结束时间]
        ...paginationSchema.shape
    })
})

// 从 Schema 推断类型
export type CreateRoleRequest = z.infer<typeof CreateRoleRequestSchema>
export type UpdateRoleRequest = z.infer<typeof UpdateRoleRequestSchema>
export type GetRolesPageRequest = z.infer<typeof GetRolesPageRequestSchema.shape.body>
