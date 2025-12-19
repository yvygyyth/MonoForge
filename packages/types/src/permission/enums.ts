/**
 * 权限相关枚举类型
 */

// 权限类型
export enum PermissionType {
    MENU = 1,
    MODULE = 2,
    API = 3,
    ELEMENT = 4
}

// 访问级别
export enum AccessLevel {
    PUBLIC = 1, // 公开：无需token即可访问
    PROTECTED = 2, // 保护：需要合法token，但不需要特定权限
    PRIVATE = 4 // 私有：需要用户有对应权限才能访问
}

// 接口类型
export enum Method {
    GET = 'GET',
    POST = 'POST',
    PUT = 'PUT',
    DELETE = 'DELETE'
}

// 菜单类型
export enum MenuType {
    TAB = 'tab',
    LINK = 'link',
    IFRAME = 'iframe'
}

// 是否启用
export enum Enabled {
    ENABLED = 1,
    DISABLED = 0
}

export enum AllowedAccessLevels {
    PUBLIC_ONLY = AccessLevel.PUBLIC,
    PROTECTED_ONLY = AccessLevel.PROTECTED,
    PROTECTED_PUBLIC = AccessLevel.PROTECTED | AccessLevel.PUBLIC,
    PRIVATE_ONLY = AccessLevel.PRIVATE,
    PRIVATE_PUBLIC = AccessLevel.PRIVATE | AccessLevel.PUBLIC,
    PRIVATE_PROTECTED = AccessLevel.PRIVATE | AccessLevel.PROTECTED,
    ALL = AccessLevel.PRIVATE | AccessLevel.PROTECTED | AccessLevel.PUBLIC
}
