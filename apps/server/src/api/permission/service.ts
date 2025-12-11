import type {
    PermissionAnyResponse,
    PermissionNodeResponse,
    PermissionTreeResponse,
    CreatePermissionRequest,
    UpdatePermissionRequest,
    GetPermissionNodesRequest,
    GetPermissionsListRequest
} from '@zjasjs/types'
import { PermissionRepository } from '@/api/permission/repository'
import { logger } from '@/server'
import { Events, eventManager } from '@/common/utils/eventManager'
import { getAllowedAccessLevels, downgradeAccessLevel } from './permissionRules'
import { permissionMapper } from '@/services/permissionMapper'
export class PermissionService {
    private permissionRepository: PermissionRepository

    constructor(repository: PermissionRepository = new PermissionRepository()) {
        this.permissionRepository = repository
    }

    // ==============================
    // 权限相关服务
    // ==============================

    /**
     * 获取权限树
     */
    getPermissionTree(): PermissionTreeResponse[] {
        try {
            const allPermissions = this.permissionRepository.findAllPermissions()
            return this.buildPermissionTree(allPermissions)
        } catch (ex) {
            const errorMessage = `Error building permission tree: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 构建权限树的核心逻辑
     */
    private buildPermissionTree(permissions: PermissionAnyResponse[]): PermissionTreeResponse[] {
        const permissionMap = new Map<number, PermissionTreeResponse>()
        const rootPermissions: PermissionTreeResponse[] = []

        // 将所有权限转换为PermissionTree格式并建立映射
        for (const permission of permissions) {
            const treeNode: PermissionTreeResponse = {
                ...permission,
                children: []
            }
            permissionMap.set(permission.id, treeNode)
        }

        // 构建树形结构
        for (const permission of permissions) {
            const treeNode = permissionMap.get(permission.id)!

            if (permission.parent_id) {
                const parent = permissionMap.get(permission.parent_id)
                if (parent) {
                    parent.children = parent.children || []
                    parent.children.push(treeNode)
                } else {
                    // 父权限不存在，作为根节点处理
                    rootPermissions.push(treeNode)
                }
            } else {
                // 根权限
                rootPermissions.push(treeNode)
            }
        }

        return rootPermissions
    }

    /**
     * 获取权限节点（根据parent_id获取子权限或根权限）
     */
    getPermissionNodes(params: GetPermissionNodesRequest): PermissionNodeResponse[] {
        try {
            // 根据parent_id获取权限节点
            const permissions = this.permissionRepository.getPermissionNodesByParentId(params)

            // 为每个权限节点添加hasChildren属性
            return permissions.map((permission) => ({
                ...permission,
                hasChildren: this.permissionRepository.hasChildPermissions(permission.id)
            }))
        } catch (ex) {
            const errorMessage = `Error getting permission nodes: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 根据ID获取权限
     */
    getPermissionById(id: number): PermissionAnyResponse {
        try {
            const permission = this.permissionRepository.findPermissionById(id)
            if (!permission) {
                throw new Error('Permission not found')
            }
            return permission
        } catch (ex) {
            const errorMessage = `Error finding permission with id ${id}: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 校验创建权限参数（客户端数据限制）
     */
    public validateCreatePermissionParams(params: CreatePermissionRequest): CreatePermissionRequest {
        try {
            // 创建操作：如果type为3，则直接报错
            if ('type' in params && params.type === 3) {
                throw new Error('Cannot create permission with type 3')
            }

            return params
        } catch (ex) {
            const errorMessage = `Error validating create permission params: ${(ex as Error).message}`
            throw new Error(errorMessage)
        }
    }

    /**
     * 校验更新权限参数（客户端数据限制）
     */
    public validateUpdatePermissionParams(params: UpdatePermissionRequest): UpdatePermissionRequest {
        try {
            if (params.type === 3) {
                const existingPermission = this.permissionRepository.findPermissionById(params.id)
                if (!existingPermission) {
                    throw new Error('权限不存在，请检查权限ID')
                }
                // 如果提供了access_level，验证它是否在允许的范围内
                if (params.access_level !== undefined) {
                    const allowedMask = existingPermission.allowed_access_levels

                    // 验证access_level是否在允许的范围内
                    if (!(params.access_level & allowedMask)) {
                        throw new Error(
                            `Access level ${params.access_level} is not allowed. Allowed access levels: ${allowedMask}`
                        )
                    }
                }

                // 如果现有权限类型为3，只保留id和name字段，过滤其他属性
                return params
            }

            return params
        } catch (ex) {
            const errorMessage = `Error validating update permission params: ${(ex as Error).message}`
            throw new Error(errorMessage)
        }
    }

    /**
     * 创建权限
     */
    createPermission(params: CreatePermissionRequest): PermissionAnyResponse {
        try {
            // 自动计算allowed_access_levels字段
            const allowedAccessLevels = getAllowedAccessLevels(params)
            params.access_level = downgradeAccessLevel(params.access_level, allowedAccessLevels)

            // 调用repository保存，传入计算好的allowed_access_levels
            const permission = this.permissionRepository.createPermission({
                ...params,
                allowed_access_levels: allowedAccessLevels
            })

            eventManager.emit(Events.PERMISSIONS_UPDATED, { permission: permission })
            return permission
        } catch (ex) {
            const errorMessage = (ex as Error).message
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 更新权限
     */
    updatePermission(params: UpdatePermissionRequest): PermissionAnyResponse {
        try {
            // 调用repository保存，传入补齐后的完整字段
            const updatedPermission = this.permissionRepository.updatePermission(params)

            eventManager.emit(Events.PERMISSIONS_UPDATED, { permission: updatedPermission })
            return updatedPermission
        } catch (ex) {
            const errorMessage = (ex as Error).message
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 删除权限
     */
    deletePermission(id: number): boolean {
        try {
            // 检查权限是否存在
            const permission = this.permissionRepository.findPermissionById(id)
            if (!permission) {
                throw new Error('Permission not found')
            }

            // 检查是否有子权限，如果有则不允许删除
            const hasChildren = this.permissionRepository.hasChildPermissions(id)
            if (hasChildren) {
                throw new Error('请先删除子权限')
            }

            // 删除权限（将子权限的parent_id置空，自动删除相关的角色权限关系）
            const success = this.permissionRepository.deletePermission(id)
            if (!success) {
                throw new Error('Failed to delete permission')
            }
            eventManager.emit(Events.PERMISSIONS_DELETED, { permissionId: id })
            return true
        } catch (ex) {
            const errorMessage = `Error deleting permission with id ${id}: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 批量获取权限（根据ID数组）
     */
    getPermissionsByIds(ids: number[]): PermissionAnyResponse[] {
        try {
            // 获取权限列表
            const permissions = this.permissionRepository.getPermissionsByIds(ids)

            // 检查是否所有权限都存在
            if (permissions.length !== ids.length) {
                throw new Error(`Some permissions not found: ${ids.join(', ')}`)
            }

            return permissions
        } catch (ex) {
            const errorMessage = `Error getting permissions by IDs: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 获取权限列表（支持分页、类型筛选、名称搜索）
     */
    getPermissionsList(params: GetPermissionsListRequest) {
        try {
            // 获取权限列表
            return this.permissionRepository.getPermissionsList(params)
        } catch (ex) {
            const errorMessage = `Error getting permissions list: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 根据角色ID列表获取完整权限列表
     */
    getPermissionsByRoleIds(roleIds: number[]): PermissionAnyResponse[] {
        try {
            if (!roleIds || roleIds.length === 0) {
                return []
            }

            const permissionIdSet = permissionMapper.getPermissionIdsByRoleIds(roleIds)
            const uniquePermissionIds = Array.from(permissionIdSet)

            if (uniquePermissionIds.length === 0) {
                return []
            }

            return this.permissionRepository.getPermissionsByIds(uniquePermissionIds)
        } catch (ex) {
            const errorMessage = `Error getting permissions by role IDs: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }
}

export const permissionService = new PermissionService()
