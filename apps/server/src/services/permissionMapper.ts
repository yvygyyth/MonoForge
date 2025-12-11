import {
    AccessLevel,
    PermissionType,
    PermissionMetaApiSchema,
    type PermissionAnyResponse,
    type RoleResponse
} from '@zjasjs/types'
import { permissionService } from '@/api/permission/service'
import { logger } from '@/server'
import { singleton } from 'arg-singleton'
import { pathToRegexp } from 'path-to-regexp'
import { roleService } from '@/api/role/service'
import { Events, eventManager } from '@/common/utils/eventManager'
import { z } from 'zod'

type RoleId = number
type PermissionId = number

export const generatePermissionCode = (path: string = 'root', method: string): string => {
    return `${path}_${method}`
}

/**
 * 路由权限映射器
 * 在服务器启动时构建路由到权限ID的映射表，用于快速权限验证
 * 支持路径参数匹配（如 /roles/:id）
 */
export class PermissionMapper {
    private rolePermissionMap = new Map<RoleId, Set<PermissionId>>()
    private routePermissionMap = new Map<string, PermissionId>()
    // 存储路径模式和对应的正则表达式
    private routePatterns: Array<{
        pattern: string
        regexp: RegExp
        method: string
        permissionId: number
    }> = []
    // 公开等级权限ID集合
    private publicPermissionIds = new Set<PermissionId>()
    // 保护等级权限ID集合
    private protectedPermissionIds = new Set<PermissionId>()

    constructor() {
        eventManager.on(Events.PERMISSIONS_UPDATED, (event) => {
            this.handlePermissionUpdate(event.permission)
        })
        eventManager.on(Events.PERMISSIONS_DELETED, (event) => {
            this.handlePermissionDelete(event.permissionId)
        })
        eventManager.on(Events.ROLES_UPDATED, (event) => {
            this.updateRolePermissionCache(event.role)
        })
        eventManager.on(Events.ROLES_DELETED, (event) => {
            this.removeRolePermissionCache(event.roleId)
        })
    }
    /**
     * 初始化权限映射表
     * 在服务器启动后调用，获取所有type=3（API）的权限并构建映射
     */
    public initialize(): void {
        try {
            // 1. 初始化路由权限映射
            this.initializeRoutePermissionMapping()

            // 2. 初始化角色权限缓存
            this.initializeRolePermissionCache()
        } catch (error) {
            logger.error(`权限映射表初始化失败: ${error}`)
            throw error
        }
    }

    /**
     * 初始化路由权限映射
     */
    private initializeRoutePermissionMapping(): void {
        // 清空集合
        this.publicPermissionIds.clear()
        this.protectedPermissionIds.clear()

        // 获取所有API类型的权限（包括所有访问级别）
        const { data: apiPermissions } = permissionService.getPermissionsList({
            type: PermissionType.API,
            page: 1,
            limit: -1 // 获取所有记录
        })

        for (const permission of apiPermissions) {
            // 根据访问级别分类存储权限ID
            switch (permission.access_level) {
                case AccessLevel.PUBLIC:
                    this.publicPermissionIds.add(permission.id)
                    break
                case AccessLevel.PROTECTED:
                    this.protectedPermissionIds.add(permission.id)
                    break
                case AccessLevel.PRIVATE:
                    break
            }

            // 只有私有权限需要建立路由映射（公开和保护权限不需要权限验证）
            if (permission.access_level === AccessLevel.PRIVATE) {
                // 从 meta 中获取 method 和 route（根据新模型）
                const rawMeta = permission.meta
                let parsedMeta: unknown

                try {
                    parsedMeta = typeof rawMeta === 'string' ? JSON.parse(rawMeta) : rawMeta
                } catch (err) {
                    logger.warn(`权限 meta 解析失败，跳过路由映射构建: ${permission.id}, ${err}`)
                    continue
                }

                const parseResult = PermissionMetaApiSchema.safeParse(parsedMeta)
                if (!parseResult.success) {
                    logger.warn(`权限 meta 结构不符合要求，跳过路由映射构建: ${permission.id}`)
                    continue
                }

                const { route, method } = parseResult.data

                if (route && method) {
                    // 保持原有的直接映射（用于精确匹配）
                    const routeKey = generatePermissionCode(route, method)
                    this.routePermissionMap.set(routeKey, permission.id)

                    const regexpResult = pathToRegexp(route)

                    this.routePatterns.push({
                        pattern: route,
                        regexp: regexpResult.regexp,
                        method: method,
                        permissionId: permission.id
                    })
                }
            }
        }

        logger.info(
            `路由权限映射初始化完成，共加载 ${apiPermissions.length} 个API权限（其中 ${this.routePatterns.length} 个支持路径参数匹配），保护权限 ${this.protectedPermissionIds.size} 个，公开权限 ${this.publicPermissionIds.size} 个`
        )
    }

    /**
     * 初始化角色权限缓存
     */
    private initializeRolePermissionCache(): void {
        // 获取所有角色及其权限
        const { data: roles } = roleService.queryRoles({
            page: 1,
            limit: -1 // 获取所有角色
        })

        for (const role of roles) {
            const permissionSet = new Set<PermissionId>(role.permissionIds)
            this.rolePermissionMap.set(role.id, permissionSet)
        }

        logger.info(`角色权限缓存初始化完成，共缓存 ${roles.length} 个角色的权限信息`)
    }

    /**
     * 更新指定角色的权限缓存
     * @param role 角色信息
     */
    public updateRolePermissionCache(role: RoleResponse): void {
        const roleId = role.id
        try {
            // 获取指定角色的详细信息（包含权限）
            const roleDetail = roleService.getRoleById(roleId)

            if (!roleDetail) {
                logger.warn(`更新角色权限缓存失败：角色ID ${roleId} 不存在`)
                return
            }

            const permissionSet = new Set<PermissionId>(roleDetail.permissionIds)

            this.rolePermissionMap.set(roleId, permissionSet)

            logger.info(`角色 ${roleId} 的权限缓存已更新，共 ${permissionSet.size} 个权限`)
        } catch (error) {
            logger.error(`更新角色 ${roleId} 权限缓存失败: ${error}`)
        }
    }

    /**
     * 删除指定角色的权限缓存
     * @param roleId 角色ID
     */
    public removeRolePermissionCache(roleId: RoleId): void {
        const removed = this.rolePermissionMap.delete(roleId)
        if (removed) {
            logger.info(`已删除角色 ${roleId} 的权限缓存`)
        } else {
            logger.warn(`尝试删除不存在的角色权限缓存：角色ID ${roleId}`)
        }
    }

    /**
     * 处理权限更新事件
     * 重新初始化整个权限映射表以确保数据一致性
     * @param permission 更新的权限（可能是任意类型，但后台服务主要校验 API 权限）
     */
    private handlePermissionUpdate(permission: PermissionAnyResponse): void {
        try {
            this.initialize()
        } catch (error) {
            logger.error(`处理权限更新事件失败 (权限ID: ${permission.id}): ${error}`)
        }
    }

    /**
     * 处理权限删除事件
     * 直接从内存映射表中删除对应的权限ID
     * @param permissionId 删除的权限ID
     */
    private handlePermissionDelete(permissionId: PermissionId): void {
        try {
            // 1. 从路由权限映射中删除
            for (const [routeKey, pId] of this.routePermissionMap.entries()) {
                if (pId === permissionId) {
                    this.routePermissionMap.delete(routeKey)
                    logger.debug(`从路由权限映射中删除: ${routeKey} -> ${permissionId}`)
                    break
                }
            }

            // 2. 从路由模式数组中删除
            this.routePatterns = this.routePatterns.filter((pattern) => pattern.permissionId !== permissionId)

            // 3. 从公开和保护权限集合中删除
            this.publicPermissionIds.delete(permissionId)
            this.protectedPermissionIds.delete(permissionId)

            // 4. 从所有角色的权限集合中删除该权限ID
            for (const [_, permissionSet] of this.rolePermissionMap.entries()) {
                if (permissionSet.has(permissionId)) {
                    permissionSet.delete(permissionId)
                }
            }
        } catch (error) {
            logger.error(`处理权限删除事件失败 (权限ID: ${permissionId}): ${error}`)
        }
    }

    /**
     * 检查用户角色是否拥有指定权限（高性能O1查询）
     * @param roleIds 用户的角色ID数组
     * @param method HTTP方法
     * @param path 请求路径
     * @returns 是否拥有权限
     */
    public hasPermission(roleIds: RoleId[], permissionId: PermissionId | undefined): boolean {
        // 1. 获取请求对应的权限ID
        if (permissionId === undefined) {
            // 如果路由不需要权限验证，则直接放行
            return true
        }

        // 2. 检查用户的任一角色是否拥有该权限
        for (const roleId of roleIds) {
            const rolePermissions = this.rolePermissionMap.get(roleId)

            if (rolePermissions && rolePermissions.has(permissionId)) {
                return true
            }
        }
        return false
    }
    /**
     * 查看是否是公开权限
     * @returns 公开权限ID的集合（只读）
     */
    public isPublicPermission(permissionId: PermissionId | undefined): boolean {
        if (permissionId === undefined) {
            // 如果路由不需要权限验证，则直接放行
            return true
        }
        return this.publicPermissionIds.has(permissionId)
    }

    /**
     * 查看是否是保护权限
     * @returns 保护权限ID的集合（只读）
     */
    public isProtectedPermission(permissionId: PermissionId | undefined): boolean {
        if (permissionId === undefined) {
            // 如果路由不需要权限验证，则直接放行
            return true
        }
        return this.protectedPermissionIds.has(permissionId)
    }
    /**
     * 根据请求方法和路径获取对应的权限ID
     * @param method HTTP方法 (GET, POST, PUT, DELETE等)
     * @param path 请求路径
     * @returns 权限ID，如果未找到返回undefined
     */
    public getPermissionId(method: string, path: string): number | undefined {
        // 1. 首先尝试精确匹配（用于没有参数的路由）
        const routeKey = generatePermissionCode(path, method)
        const exactMatch = this.routePermissionMap.get(routeKey)
        if (exactMatch) {
            return exactMatch
        }

        // 2. 如果精确匹配失败，尝试路径参数匹配
        for (const routePattern of this.routePatterns) {
            // 检查方法是否匹配
            if (routePattern.method !== method) {
                continue
            }

            // 检查路径是否匹配正则表达式
            const match = routePattern.regexp.exec(path)
            if (match) {
                return routePattern.permissionId
            }
        }

        // 3. 都没有匹配到
        logger.debug(`未找到路径权限映射: ${method} ${path}`)
        return undefined
    }

    /**
     * 根据角色ID列表获取权限ID（使用内存缓存）
     */
    public getPermissionIdsByRoleIds(roleIds: RoleId[]): Set<PermissionId> {
        const permissionSet = new Set<PermissionId>()

        for (const roleId of roleIds) {
            const rolePermissions = this.rolePermissionMap.get(roleId)
            if (rolePermissions) {
                rolePermissions.forEach((pid) => permissionSet.add(pid))
            }
        }

        return permissionSet
    }
}

// 导出单例实例
export const SingletonPermissionMapper = singleton(PermissionMapper)
export const permissionMapper = new SingletonPermissionMapper()
