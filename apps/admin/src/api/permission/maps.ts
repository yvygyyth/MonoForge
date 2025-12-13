import { PermissionType, AccessLevel, Method, MenuType } from '@zjasjs/types'

/**
 * 权限类型枚举到中文的映射
 */
export const PERMISSION_TYPE_MAP: Record<PermissionType, string> = {
    [PermissionType.MENU]: '菜单',
    [PermissionType.MODULE]: '页面',
    [PermissionType.API]: 'API',
    [PermissionType.ELEMENT]: '按钮'
}

/**
 * 访问级别枚举到中文的映射
 */
export const ACCESS_LEVEL_MAP: Record<AccessLevel, string> = {
    [AccessLevel.PUBLIC]: '公开',
    [AccessLevel.PROTECTED]: '登录',
    [AccessLevel.PRIVATE]: '权限'
}

/**
 * HTTP 方法枚举到中文的映射
 */
export const METHOD_MAP: Record<Method, string> = {
    [Method.GET]: 'GET',
    [Method.POST]: 'POST',
    [Method.PUT]: 'PUT',
    [Method.DELETE]: 'DELETE'
}

/**
 * 菜单类型枚举到中文的映射
 */
export const MENU_TYPE_MAP: Record<MenuType, string> = {
    [MenuType.TAB]: '标签页',
    [MenuType.LINK]: '链接',
    [MenuType.IFRAME]: '内嵌框架'
}
