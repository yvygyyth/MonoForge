import { z } from 'zod'
import { MenuType, PermissionType } from './enums'

/**
 * 权限相关的共享类型定义
 * 这些类型在请求和响应中都会使用到
 */

// Meta信息Schema（存储method和route等扩展信息）
// API 字段类型
export const PermissionMetaApiSchema = z.object({
    method: z.string(),
    route: z.string()
})

// Menu 字段类型（用于 MENU 类型）
export const PermissionMetaMeauSchema = z.object({
    icon: z.string(),
    component: z.string().optional(),
    path: z.string(),
    keepAlive: z.boolean(),
    menuType: z.nativeEnum(MenuType)
})

export const PermissionMetaModuleSchema = z.record(z.any())

// Extra 扩展类型
export const PermissionMetaElementSchema = z.record(z.any())

// meta 可以是多种类型
export const PermissionMetaSchema = z.union([
    PermissionMetaApiSchema,
    PermissionMetaMeauSchema,
    PermissionMetaModuleSchema,
    PermissionMetaElementSchema
])

export interface MetaParseResult {
    [PermissionType.API]: PermissionMetaApi
    [PermissionType.MENU]: PermissionMetaMeau
    [PermissionType.MODULE]: PermissionMetaModule
    [PermissionType.ELEMENT]: PermissionMetaElement
}

// 从 Schema 推断类型
export type PermissionMetaApi = z.infer<typeof PermissionMetaApiSchema>
export type PermissionMetaMeau = z.infer<typeof PermissionMetaMeauSchema>
export type PermissionMetaModule = z.infer<typeof PermissionMetaModuleSchema>
export type PermissionMetaElement = z.infer<typeof PermissionMetaElementSchema>
export type PermissionMeta = z.infer<typeof PermissionMetaSchema>
