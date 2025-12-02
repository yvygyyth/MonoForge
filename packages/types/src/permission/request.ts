import { z } from 'zod'
import { PermissionType, AccessLevel } from './enums'
import { idSchema, paginationSchema } from '../common'

/**
 * 前端入参的 Zod Schema 和类型
 * 用于验证客户端发送的请求数据
 */

// Meta信息Schema（存储method和route等扩展信息）
// API 字段类型
export const PermissionMetaApiSchema = z.object({
    method: z.string(),
    route: z.string()
})

// UI 字段类型
export const PermissionMetaUiSchema = z.object({
    icon: z.string(),
    hidden: z.boolean(),
    sort: z.number(),
    keepAlive: z.boolean()
})

// Extra 扩展类型
export const PermissionMetaExtraSchema = z.record(z.any())

// meta 可以是多种类型
export const PermissionMetaSchema = z.union([
    PermissionMetaApiSchema,
    PermissionMetaUiSchema,
    PermissionMetaExtraSchema
])

// Permission 基础 Schema（用于创建和更新）
export const PermissionBaseSchema = z.object({
    name: z.string(),
    type: z.nativeEnum(PermissionType), // 1=menu,2=page,3=api,4=button...
    parent_id: z.number().nullable().optional(),
    access_level: z.nativeEnum(AccessLevel),
    meta: PermissionMetaSchema.optional() // 泛型 meta
})

// 权限创建请求 Schema（客户端输入，不包含服务端自动生成的字段）
export const CreatePermissionRequestSchema = PermissionBaseSchema

// 权限更新请求 Schema（客户端输入，不包含服务端自动生成的字段）
export const UpdatePermissionRequestSchema = PermissionBaseSchema.extend({
    id: z.number().positive()
})

// 权限保存请求 Schema（使用union自动区分创建或更新）
export const SavePermissionRequestSchema = z.object({
    body: z.union([
        UpdatePermissionRequestSchema, // 先检查更新模式（有id）
        CreatePermissionRequestSchema // 再检查创建模式（无id）
    ])
})

// 获取单个权限请求 Schema
export const GetPermissionRequestSchema = z.object({
    params: z.object({ id: idSchema })
})

// 获取权限节点请求 Schema（根据parent_id获取子权限或根权限）
export const GetPermissionNodesRequestSchema = z.object({
    body: z.object({
        parent_id: idSchema.optional() // 父权限ID，不传则返回根权限（parent_id为null）
    })
})

// 批量获取权限请求 Schema
export const GetPermissionsByIdsRequestSchema = z.object({
    body: z.object({
        ids: z.array(idSchema).min(1) // 权限ID数组，至少包含一个ID
    })
})

// 权限列表查询请求 Schema
export const GetPermissionsListRequestSchema = z.object({
    body: z.object({
        type: z.number().optional(), // 权限类型（可选）
        name: z.string().optional(), // 权限名称搜索（可选）
        access_level: z.nativeEnum(AccessLevel).optional(), // 访问级别（可选）
        ...paginationSchema.shape
    })
})

// 从 Schema 推断类型
export type CreatePermissionRequest = z.infer<typeof CreatePermissionRequestSchema>
export type UpdatePermissionRequest = z.infer<typeof UpdatePermissionRequestSchema>
export type SavePermissionRequest = z.infer<typeof SavePermissionRequestSchema.shape.body>
export type GetPermissionNodesRequest = z.infer<typeof GetPermissionNodesRequestSchema.shape.body>
export type GetPermissionsByIdsRequest = z.infer<typeof GetPermissionsByIdsRequestSchema.shape.body>
export type GetPermissionsListRequest = z.infer<typeof GetPermissionsListRequestSchema.shape.body>
