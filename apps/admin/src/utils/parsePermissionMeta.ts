import type { PermissionNodeResponse, PermissionResponse, PermissionTreeResponse, MetaParseResult } from '@zjasjs/types'
import { PermissionType } from '@zjasjs/types'

/**
 * 根据权限类型解析 meta 字段
 * @param meta JSON 字符串或对象
 * @param type 权限类型
 * @returns 解析后的 meta 对象
 */
function parseMetaByType<T extends PermissionType>(
    meta: string | null | undefined,
    type: T
): MetaParseResult[T] | undefined {
    if (!meta) {
        return undefined
    }

    try {
        const parsed = typeof meta === 'string' ? JSON.parse(meta) : meta
        return parsed as MetaParseResult[T]
    } catch {
        // 解析失败时返回 undefined
        return undefined
    }
}

/**
 * 解析单个权限响应，将 meta 字段从 JSON 字符串转换为对象
 * 根据权限的 type 字段，meta 的类型会自动推导：
 * - API (3): PermissionMetaApi
 * - MENU (1): PermissionMetaMeau
 * - MODULE (2): PermissionMetaModule
 * - ELEMENT (4): PermissionMetaElement
 */
export function parsePermission<T extends PermissionResponse>(
    permission: T
): Omit<T, 'meta'> & {
    meta?: MetaParseResult[T['type']]
} {
    const { meta, ...rest } = permission
    return {
        ...rest,
        meta: parseMetaByType(meta, permission.type as T['type'])
    } as Omit<T, 'meta'> & {
        meta?: MetaParseResult[T['type']]
    }
}

/**
 * 解析权限响应数组，将 meta 字段从 JSON 字符串转换为对象
 * 根据每个权限的 type 字段，meta 的类型会自动推导：
 * - API (3): PermissionMetaApi
 * - MENU (1): PermissionMetaMeau
 * - MODULE (2): PermissionMetaModule
 * - ELEMENT (4): PermissionMetaElement
 */
export function parsePermissionArray<T extends PermissionResponse>(
    arr: T[]
): Array<
    Omit<T, 'meta'> & {
        meta?: MetaParseResult[T['type']]
    }
> {
    return arr.map((item) => parsePermission(item))
}
