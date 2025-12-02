import type { PermissionType, AccessLevel, Method } from '@zjasjs/types'

export interface PermissionDb {
    /** 权限ID */
    id: number
    /** 权限名称 */
    name: string
    /** 权限类型：1=menu, 2=module, 3=api, 4=element */
    type: PermissionType
    /** Meta 信息（JSON 字符串，存储格式） */
    meta: string | null
    /** 父权限ID */
    parent_id: number | null
    /** 访问级别：1=public, 2=protected, 4=private */
    access_level: AccessLevel
    /** 允许的访问级别（位掩码） */
    allowed_access_levels: number
    /** 创建时间（时间戳） */
    created_at: number
}

/**
 * 权限表插入/更新时的数据类型
 * 用于 INSERT 或 UPDATE 操作
 */
export interface PermissionInsertRow {
    /** 权限ID（可选，用于更新） */
    id?: number
    /** 权限名称 */
    name: string
    /** 权限类型 */
    type: number
    /** Meta 信息（JSON 字符串） */
    meta?: string | null
    /** 父权限ID */
    parent_id?: number | null
    /** 访问级别 */
    access_level: number
    /** 允许的访问级别 */
    allowed_access_levels: number
}

/**
 * 权限表查询结果类型（包含 meta 字符串）
 * 用于从数据库查询后、解析 meta 之前的数据类型
 */
export type PermissionRowWithMetaString = PermissionDb
