import type { Express } from 'express'
import expressListEndpoints from 'express-list-endpoints'
import { z } from 'zod'
import { shouldSkipRoute } from './skipPatterns'
import type { CreatePermissionRequest } from '@zjasjs/types'
import { Enabled } from '@zjasjs/types'
import { permissionService } from '@/api/permission/service'
import { Method, PermissionType, AccessLevel, PermissionMetaApiSchema } from '@zjasjs/types'
import { generatePermissionCode } from '@/services/permissionMapper'

interface RouteInfo {
    path: string
    methods: string[]
}

export const initPermissionSeed = (app: Express): number[] => {
    const expressRoutes = expressListEndpoints(app)
    const allRoutes: RouteInfo[] = expressRoutes.map((route) => ({
        path: route.path,
        methods: route.methods
    }))

    // 获取数据库中所有 API 类型的权限
    const existingApiPermissions = permissionService.getPermissionNodes({
        type: PermissionType.API
    })

    // 生成新的权限码集合（用于对比）
    const newPermissionCodes = new Set<string>()
    const filteredRoutes = allRoutes.filter((route) => !shouldSkipRoute(route.path))

    for (const route of filteredRoutes) {
        for (const method of route.methods) {
            const permissionCode = generatePermissionCode(route.path, method)
            newPermissionCodes.add(permissionCode)
        }
    }

    // 删除数据库中存在但新权限中不存在的 API 权限
    for (const existingPermission of existingApiPermissions) {
        // 从 meta 中提取 route 和 method 生成 key
        const meta = existingPermission.meta
        if (meta) {
            const apiMeta = JSON.parse(meta) as z.infer<typeof PermissionMetaApiSchema>
            const permissionKey = generatePermissionCode(apiMeta.route, apiMeta.method)
            if (!newPermissionCodes.has(permissionKey)) {
                try {
                    // 使用 forceDeletePermission 允许删除 API 权限（服务器内部操作）
                    permissionService.forceDeletePermission(existingPermission.id)
                    console.log(`已删除权限: ${permissionKey}`)
                } catch (error) {
                    console.error(`删除权限失败 ${permissionKey}:`, error)
                }
            }
        }
    }

    // 生成并保存新的权限
    const permissions = generatePermissionsFromRoutes(allRoutes)
    return Array.from(permissions)
}

function generatePermissionsFromRoutes(routes: RouteInfo[]): Set<number> {
    const permissions: Set<number> = new Set()
    const filteredRoutes = routes.filter((route) => !shouldSkipRoute(route.path))

    const modulePermissions: Record<string, number> = {}

    for (const route of filteredRoutes) {
        const module = extractModuleFromPath(route.path)

        if (module && !modulePermissions[module]) {
            const modulePermissionId = createModulePermission(module)
            if (modulePermissionId) {
                modulePermissions[module] = modulePermissionId
                permissions.add(modulePermissionId)
            }
        }

        const parentId = module ? modulePermissions[module] : null

        for (const method of route.methods) {
            const permissionId = createPermissionForRoute(route.path, method, parentId)
            permissions.add(permissionId)
        }
    }
    return permissions
}

function createModulePermission(module: string): number | null {
    const moduleName = `${module}_module`
    // 根据模块名称查找对应的模块权限
    const existingPermissions = permissionService.getPermissionNodes({
        type: PermissionType.MODULE,
        keyword: moduleName
    })
    // 精确匹配模块名称
    const existingPermission = existingPermissions.find((p) => p.name === moduleName)
    if (existingPermission) {
        return existingPermission.id
    }

    const permissionParams: CreatePermissionRequest = {
        name: moduleName,
        code: `module_${module}`, // 模块权限编码
        type: PermissionType.MODULE,
        access_level: AccessLevel.PRIVATE,
        enabled: Enabled.ENABLED,
        pid: null
    }

    const createdPermission = permissionService.createPermission(permissionParams)
    return createdPermission.id
}

function extractModuleFromPath(path: string): string | null {
    const segments = path.replace(/^\/+/, '').split('/')
    const firstSegment = segments[0]
    return firstSegment
}

function createPermissionForRoute(path: string, method: string, pid: number | null): number {
    // 根据新模型，将 method 和 route 放在 meta 对象中
    const meta: z.infer<typeof PermissionMetaApiSchema> = {
        method: method as Method,
        route: path
    }

    // 查找所有 API 类型的权限，根据 meta 中的 route 和 method 匹配
    const existingPermissions = permissionService.getPermissionNodes({
        type: PermissionType.API
    })

    const existingPermission = existingPermissions.find((p) => {
        const pMeta = p.meta
        if (pMeta) {
            const apiMeta = JSON.parse(pMeta) as z.infer<typeof PermissionMetaApiSchema>
            return apiMeta.route === path && apiMeta.method === method
        }
        return false
    })

    if (existingPermission) {
        return existingPermission.id
    }

    const permissionCode = generatePermissionCode(path, method)
    const permissionParams: CreatePermissionRequest = {
        name: permissionCode,
        code: permissionCode, // 使用生成的权限编码作为 code
        type: PermissionType.API,
        enabled: Enabled.ENABLED,
        meta: meta,
        pid: pid,
        access_level: AccessLevel.PRIVATE
    }

    const createdPermission = permissionService.createPermission(permissionParams)
    return createdPermission.id
}
