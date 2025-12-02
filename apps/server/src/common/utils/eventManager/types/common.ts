import type { PermissionAnyResponse } from '@zjasjs/types'
import type { Role } from '@/api/role/type'

export enum Events {
    SECRETS_UPDATED = 'secrets:updated',
    PERMISSIONS_UPDATED = 'permissions:updated',
    PERMISSIONS_DELETED = 'permissions:deleted',
    ROLES_UPDATED = 'roles:updated',
    ROLES_DELETED = 'roles:deleted'
}

// 定义事件类型
export type CommonEventMap = {
    // 密钥更新事件（通用）
    [Events.SECRETS_UPDATED]: {
        key: string // 更新的密钥key
    }

    // 权限更新事件（通用）
    [Events.PERMISSIONS_UPDATED]: {
        permission: PermissionAnyResponse // 更新的权限
    }

    // 权限删除事件（通用）
    [Events.PERMISSIONS_DELETED]: {
        permissionId: number // 删除的权限ID
    }

    // 角色更新事件（通用）
    [Events.ROLES_UPDATED]: {
        role: Role // 更新的角色ID
    }

    // 角色删除事件（通用）
    [Events.ROLES_DELETED]: {
        roleId: number // 删除的角色ID
    }
    // 可以在这里添加其他事件类型
    // 'other:event': SomePayloadType;
}
