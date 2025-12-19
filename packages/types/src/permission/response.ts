import { z } from 'zod'
import { PermissionType, AccessLevel, Method, AllowedAccessLevels, Enabled } from './enums'

/**
 * 后端返回给前端的 Zod Schema 和类型定义
 * 这些 Schema 用于生成 OpenAPI 文档，类型通过 z.infer 从 Schema 生成
 * 注意：数据库返回的数据已经是类型安全的，这些 Schema 仅用于 API 文档生成
 */

// Permission 基础响应 Schema
export const PermissionResponseSchema = z.object({
    id: z.number(),
    name: z.string(),
    code: z.string(),
    type: z.nativeEnum(PermissionType), // 1=menu,2=page,3=api,4=button...
    pid: z.number().nullable(),
    sort: z.number(), // 排序字段
    access_level: z.nativeEnum(AccessLevel),
    allowed_access_levels: z.nativeEnum(AllowedAccessLevels),
    meta: z.string().nullable(), // meta 直接返回字符串，不再解析为对象
    enabled: z.nativeEnum(Enabled),
    created_at: z.number()
})

// 权限节点响应 Schema（包含是否有子节点信息）
export const PermissionNodeResponseSchema = PermissionResponseSchema.extend({
    hasChildren: z.boolean()
})

// 递归权限树响应 Schema（用于生成 API 文档）
// 注意：使用 z.lazy 处理递归结构，类型通过 z.infer 推断
export const PermissionTreeResponseSchema: z.ZodType<any> = z.lazy(() =>
    PermissionResponseSchema.extend({
        children: z.array(PermissionTreeResponseSchema)
    })
)

// 从 Schema 推断类型
export type PermissionResponse = z.infer<typeof PermissionResponseSchema>
export type PermissionNodeResponse = z.infer<typeof PermissionNodeResponseSchema>
export type PermissionTreeResponse = z.infer<typeof PermissionTreeResponseSchema>

// Meta 类型（从 request.ts 的 Schema 推断，用于类型注解）
export type PermissionMetaApi = {
    method: Method
    route: string
}

export type PermissionMetaUi = {
    icon: string
    hidden: boolean
    sort: number
    keepAlive: boolean
}

export type PermissionMetaExtra = Record<string, any>

export type PermissionMeta = PermissionMetaApi | PermissionMetaUi | PermissionMetaExtra

// 泛型类型（向后兼容，用于类型注解）
export type PermissionResponseGeneric<TMeta = PermissionMeta> = Omit<PermissionResponse, 'meta'> & {
    meta?: TMeta
}

export type PermissionNodeResponseGeneric<TMeta = PermissionMeta> = Omit<PermissionNodeResponse, 'meta'> & {
    meta?: TMeta
}

export type PermissionTreeResponseGeneric<TMeta = PermissionMeta> = Omit<PermissionTreeResponse, 'meta'> & {
    meta?: TMeta
    children: PermissionTreeResponseGeneric<TMeta>[]
}

// API 权限响应类型（默认类型，用于后台服务校验）
export type PermissionApiResponse = PermissionResponseGeneric<PermissionMetaApi>

// 通用权限响应类型（meta 为字符串类型）
export type PermissionAnyResponse = Omit<PermissionResponse, 'meta'> & {
    meta?: string | null
}

// API 权限节点响应类型
export type PermissionNodeApiResponse = PermissionNodeResponseGeneric<PermissionMetaApi>

// API 权限树响应类型
export type PermissionTreeApiResponse = PermissionTreeResponseGeneric<PermissionMetaApi>
