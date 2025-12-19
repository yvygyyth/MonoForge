import type {
    PermissionAnyResponse,
    PermissionNodeResponse,
    PermissionTreeResponse,
    CreatePermissionRequest,
    UpdatePermissionRequest,
    GetPermissionNodesRequest,
    UpdatePermissionSortRequest
} from '@zjasjs/types'
import { PermissionType, Enabled } from '@zjasjs/types'
import { PermissionRepository } from '@/api/permission/repository'
import { logger } from '@/server'
import { Events, eventManager } from '@/common/utils/eventManager'
import { getAllowedAccessLevels, downgradeAccessLevel } from '../../services/permissionMapper/permissionRules'
import { permissionMapper } from '@/services/permissionMapper'

/**
 * Sort 排序基数，用于重新分配排序时的间隔
 * 设置为 1 表示连续排序（0, 1, 2, 3...）
 * 可以设置为更大的值（如 100）来预留更多空间（0, 100, 200, 300...）
 */
const SORT_BASE = 1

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

            if (permission.pid) {
                const parent = permissionMap.get(permission.pid)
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
     * 获取权限节点（根据pid获取子权限或根权限）
     */
    getPermissionNodes(params: GetPermissionNodesRequest): PermissionNodeResponse[] {
        try {
            // 根据pid获取权限节点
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
            if ('type' in params && params.type === PermissionType.API) {
                throw new Error('不能创建API类型权限')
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
            // 获取现有权限信息
            const existingPermission = this.permissionRepository.findPermissionById(params.id)
            if (!existingPermission) {
                throw new Error('权限不存在，请检查权限ID')
            }

            // 不允许创建 type === 3 的权限（通过更新操作）
            if (params.type === PermissionType.API && existingPermission.type !== PermissionType.API) {
                throw new Error('不允许创建 API 类型权限')
            }

            // 如果现有权限是 API 类型（type === 3），不允许修改 type、meta 和 code
            if (existingPermission.type === PermissionType.API) {
                if (params.type !== undefined && params.type !== PermissionType.API) {
                    throw new Error('不允许修改 API 权限的 type')
                }

                if (params.meta !== undefined && JSON.stringify(params.meta) !== existingPermission.meta) {
                    throw new Error('不允许修改 API 权限的 meta')
                }

                // 不允许修改 API 权限的 code
                const requestCode = params.code
                if (requestCode !== undefined && requestCode !== existingPermission.code) {
                    throw new Error('不允许修改 API 权限的 code 字段')
                }

                // 验证 access_level 是否在允许的范围内
                const allowedMask = existingPermission.allowed_access_levels
                if (params.access_level !== undefined && !(params.access_level & allowedMask)) {
                    throw new Error(
                        `安全等级 ${params.access_level} 不在允许的范围内，允许的安全等级为：${allowedMask}`
                    )
                }

                // API 类型权限直接返回，使用专门的更新方法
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
            const accessLevel = downgradeAccessLevel(params.access_level, allowedAccessLevels)

            // 调用repository保存，传入计算好的allowed_access_levels
            const permission = this.permissionRepository.createPermission({
                ...params,
                access_level: accessLevel,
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
            // 根据权限类型选择不同的更新方法
            const updatedPermission =
                params.type === PermissionType.API
                    ? this.permissionRepository.updateApiPermission(params)
                    : this.permissionRepository.updatePermission(params)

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
     * 业务层判断：如果是 API 权限或存在子节点则不允许删除
     */
    deletePermission(id: number): boolean {
        try {
            // 获取权限信息以检查类型
            const permission = this.permissionRepository.findPermissionById(id)
            if (!permission) {
                throw new Error('Permission not found')
            }

            // 业务层判断：如果是 API 权限则不允许删除
            if (permission.type === PermissionType.API) {
                throw new Error('不允许删除 API 权限')
            }

            // 业务层判断：检查是否有子权限，如果有则不允许删除
            const hasChildren = this.permissionRepository.hasChildPermissions(id)
            if (hasChildren) {
                throw new Error('请先删除子权限')
            }

            // 调用 repository 层删除权限（repository 层会递归删除所有子节点）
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
     * 强制删除权限（内部使用，跳过业务逻辑检查）
     * 用于服务器内部操作，如种子脚本清理不再存在的路由权限
     */
    forceDeletePermission(id: number): boolean {
        try {
            // 检查权限是否存在
            const permission = this.permissionRepository.findPermissionById(id)
            if (!permission) {
                throw new Error('Permission not found')
            }

            // 直接调用 repository 层删除权限（repository 层会递归删除所有子节点）
            const success = this.permissionRepository.deletePermission(id)
            if (!success) {
                throw new Error('Failed to delete permission')
            }
            eventManager.emit(Events.PERMISSIONS_DELETED, { permissionId: id })
            return true
        } catch (ex) {
            const errorMessage = `Error force deleting permission with id ${id}: ${(ex as Error).message}`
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

            return this.permissionRepository
                .getPermissionsByIds(uniquePermissionIds)
                .filter((permission) => permission.enabled === Enabled.ENABLED)
        } catch (ex) {
            const errorMessage = `Error getting permissions by role IDs: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 更新单个节点排序
     */
    updatePermissionSort(params: UpdatePermissionSortRequest): PermissionAnyResponse {
        try {
            const { id, pid, position } = params

            // 1. 获取该pid下的所有兄弟节点
            const siblings = this.permissionRepository.getPermissionNodesByParentId({ pid })

            // 2. 根据position计算新的sort值
            let newSort: number
            if (siblings.length === 0) {
                // 如果没有兄弟节点，sort设为0
                newSort = 0
            } else if (position === 0) {
                // 插入到第一个位置，sort设为第一个兄弟节点的sort - 1
                newSort = siblings[0].sort - 1
            } else if (position >= siblings.length) {
                // 插入到最后，sort设为最后一个兄弟节点的sort + 1
                newSort = siblings[siblings.length - 1].sort + 1
            } else {
                // 插入到中间位置，sort设为position和position-1的sort值的中间值
                const prevSort = siblings[position - 1].sort
                const nextSort = siblings[position].sort
                const diff = Math.abs(nextSort - prevSort)

                // 如果前后两个sort值相同，或者差值太小（浮点数精度问题），重新分配整个列表
                if (prevSort === nextSort || diff < 0.0001) {
                    // 重新分配整个列表的sort值：0, SORT_BASE, 2*SORT_BASE, 3*SORT_BASE...
                    this.reallocateSorts(params)
                    // 插入的节点使用 position * SORT_BASE（因为从0开始）
                    newSort = position * SORT_BASE
                } else {
                    // 正常情况，计算中间值
                    newSort = (prevSort + nextSort) / 2
                }
            }

            // 3. 更新节点的pid和sort
            const updatedPermission = this.permissionRepository.updatePermissionPidAndSort(id, pid, newSort)

            // 排序更新不触发权限更新事件，因为权限内容本身没有变化
            return updatedPermission
        } catch (ex) {
            const errorMessage = `Error updating permission sort: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 重新分配整个列表的sort值（0, 1, 2, 3, 4, 5...）
     * @param pid 父节点ID（null表示根节点，undefined表示不改变父节点）
     * @param insertId 要插入的节点ID（不参与重新分配）
     * @param insertPosition 插入位置（从0开始）
     */
    private reallocateSorts(params: UpdatePermissionSortRequest): void {
        const { id, pid, position } = params
        // 获取所有兄弟节点（不包括要插入的节点）
        // pid 为 null 时转换为 undefined（表示查询根节点）
        const siblings = this.permissionRepository.getPermissionNodesByParentId({ pid: pid ?? undefined })

        // 构建更新列表：按原顺序重新分配 0, 1, 2, 3...
        // 前 position 个节点：sort = 0, 1, 2, ..., position - 1
        // 插入的节点：sort = position（由调用方设置）
        // 后面的节点：sort = position + 1, position + 2, ...
        const updates: Array<{ id: number; sort: number }> = []

        for (let i = 0; i < siblings.length; i++) {
            if (i < position) {
                // 插入位置之前的节点：sort = 0, SORT_BASE, 2*SORT_BASE, ..., (position-1)*SORT_BASE
                updates.push({
                    id: siblings[i].id,
                    sort: i * SORT_BASE
                })
            } else {
                // 插入位置之后的节点：sort = (position+1)*SORT_BASE, (position+2)*SORT_BASE, ...
                updates.push({
                    id: siblings[i].id,
                    sort: (i + 1) * SORT_BASE // +1 因为插入的节点占用了 i
                })
            }
        }

        // 批量更新所有节点的sort值
        if (updates.length > 0) {
            this.permissionRepository.batchUpdateSort(updates)
        }
    }
}

export const permissionService = new PermissionService()
