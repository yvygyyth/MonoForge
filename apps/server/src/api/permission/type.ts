import type {
    PermissionType,
    AccessLevel,
    CreatePermissionRequest,
    UpdatePermissionRequest,
    Enabled
} from '@zjasjs/types'

export interface PermissionDb {
    /** 权限ID */
    id: number
    /** 权限名称 */
    name: string
    /** 权限编码，用户自定义的唯一标识 */
    code: string
    /** 权限类型：1=menu, 2=module, 3=api, 4=element */
    type: PermissionType
    /** Meta 信息（JSON 字符串，存储格式） */
    meta: string | null
    /** 父权限ID */
    pid: number | null
    /** 排序字段 */
    sort: number
    /** 是否启用 */
    enabled: Enabled
    /** 访问级别：1=public, 2=protected, 4=private */
    access_level: AccessLevel
    /** 允许的访问级别（位掩码） */
    allowed_access_levels: number
    /** 创建时间（时间戳） */
    created_at: number
}

/**
 * 权限表插入时的数据类型
 * 用于 INSERT 操作
 */
export interface PermissionInsertRow extends CreatePermissionRequest {
    allowed_access_levels: number
}

export interface PermissionUpdateSortRow {
    id: number
    sort: number
}

/**
 * API 类型权限更新参数
 * 从 UpdatePermissionRequest 中提取允许更新的字段：id, name, enabled, access_level, sort, pid
 * 排除不允许更新的字段：type, meta, code
 */
export type ApiPermissionUpdateRow = Pick<
    UpdatePermissionRequest,
    'id' | 'name' | 'enabled' | 'access_level' | 'sort' | 'pid'
>
