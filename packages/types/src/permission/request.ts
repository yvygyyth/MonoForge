import { z } from 'zod'
import { PermissionType, AccessLevel, MenuType } from './enums'
import { idParamSchema, paginationSchema } from '../common'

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
    keepAlive: z.boolean(),
    menuType: z.nativeEnum(MenuType)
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
    pid: z.number().nullable(),
    sort: z.number().optional(), // 排序字段
    access_level: z.nativeEnum(AccessLevel),
    meta: PermissionMetaSchema.optional() // 泛型 meta
})

// 权限创建请求 Schema（客户端输入，不包含服务端自动生成的字段）
export const CreatePermissionRequestSchema = PermissionBaseSchema

// 权限更新请求 Schema（客户端输入，不包含服务端自动生成的字段）
export const UpdatePermissionRequestSchema = PermissionBaseSchema.extend({
    id: z.number().positive()
})

// 权限创建路由验证 Schema（用于 POST /）
export const CreatePermissionRouteSchema = z.object({
    body: CreatePermissionRequestSchema
})

// 权限更新路由验证 Schema（用于 PUT /:id）
export const UpdatePermissionRouteSchema = z.object({
    params: z.object({ id: idParamSchema }),
    body: PermissionBaseSchema // 更新时不需要 id（从 params 获取）
})

// 获取单个权限请求 Schema
export const GetPermissionRequestSchema = z.object({
    params: z.object({ id: idParamSchema })
})

// 获取权限节点请求 Schema（根据pid获取子权限或根权限）
export const GetPermissionNodesRequestSchema = z.object({
    body: z.object({
        pid: z.number().positive().nullable().optional(), // 父权限ID，不传则返回全部权限, null表示根权限
        keyword: z.string().optional(), // 模糊查询name（字段名用keyword）
        type: z.nativeEnum(PermissionType).optional(), // 精确查询type
        access_level: z.nativeEnum(AccessLevel).optional() // 精确查询access_level
    })
})

// 批量获取权限请求 Schema
export const GetPermissionsByIdsRequestSchema = z.object({
    body: z.object({
        ids: z.array(z.number().positive()).min(1) // 权限ID数组，至少包含一个ID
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

/**
 * 更新权限排序请求 Schema
 * 请求体：
 * {
 *     id: number, // 要移动的节点ID
 *     pid: number | null, // 新的父节点ID，null表示根节点，undefined表示不改变父节点
 *     position: number // 在新父节点下的位置索引（从0开始，可以是小数）
 * }
 */
export const UpdatePermissionSortRequestSchema = z.object({
    body: z.object({
        id: z.number().positive(), // 要移动的节点ID
        pid: z.number().positive().nullable().optional(), // 新的父节点ID，null表示根节点，undefined表示不改变父节点
        position: z.number().min(0) // 在新父节点下的位置索引（从0开始，可以是小数）
    })
})

// 从 Schema 推断类型
export type CreatePermissionRequest = z.infer<typeof CreatePermissionRequestSchema>
export type UpdatePermissionRequest = z.infer<typeof UpdatePermissionRequestSchema>
export type GetPermissionNodesRequest = z.infer<typeof GetPermissionNodesRequestSchema.shape.body>
export type GetPermissionsByIdsRequest = z.infer<typeof GetPermissionsByIdsRequestSchema.shape.body>
export type GetPermissionsListRequest = z.infer<typeof GetPermissionsListRequestSchema.shape.body>
export type UpdatePermissionSortRequest = z.infer<typeof UpdatePermissionSortRequestSchema.shape.body>
