import type {
    PermissionNodeResponse,
    PermissionResponse,
    PermissionMetaApi,
    PermissionMetaMeau,
    PermissionMetaExtra
} from '@zjasjs/types'
import { PermissionType } from '@zjasjs/types'

/**
 * 权限类型到 meta 类型的映射
 */
type PermissionMetaMap = {
    [PermissionType.API]: PermissionMetaApi
    [PermissionType.MENU]: PermissionMetaMeau
    [PermissionType.MODULE]: PermissionMetaMeau
    [PermissionType.ELEMENT]: PermissionMetaExtra
}

/**
 * 根据权限类型推导 meta 类型
 */
type InferMetaType<T extends PermissionType> = T extends PermissionType.API
    ? PermissionMetaApi
    : T extends PermissionType.MENU | PermissionType.MODULE
      ? PermissionMetaMeau
      : PermissionMetaExtra

/**
 * 根据权限类型解析 meta 字段
 * @param meta JSON 字符串或对象
 * @param type 权限类型
 * @returns 解析后的 meta 对象
 */
function parseMetaByType<T extends PermissionType>(
    meta: string | null | undefined,
    type: T
): InferMetaType<T> | undefined {
    if (!meta) {
        return undefined
    }

    try {
        const parsed = typeof meta === 'string' ? JSON.parse(meta) : meta

        // 根据权限类型返回对应的 meta 类型
        switch (type) {
            case PermissionType.API:
                return parsed as InferMetaType<T>
            case PermissionType.MENU:
            case PermissionType.MODULE:
                return parsed as InferMetaType<T>
            default:
                return parsed as InferMetaType<T>
        }
    } catch {
        // 解析失败时返回 undefined
        return undefined
    }
}

/**
 * 解析权限响应数组，将 meta 字段从 JSON 字符串转换为对象
 * 根据每个权限的 type 字段，meta 的类型会自动推导：
 * - API (3): PermissionMetaApi
 * - MENU (1) / MODULE (2): PermissionMetaMeau
 * - 其他: PermissionMetaExtra
 */
export function parsePermissionArray<T extends PermissionResponse>(
    arr: T[]
): Array<
    Omit<T, 'meta'> & {
        meta?: InferMetaType<T['type']>
    }
> {
    return arr.map((item) => {
        const { meta, ...rest } = item
        return {
            ...rest,
            meta: parseMetaByType(meta, item.type as T['type'])
        } as Omit<T, 'meta'> & {
            meta?: InferMetaType<T['type']>
        }
    })
}
