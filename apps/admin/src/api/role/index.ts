import { idempotentRequestor, cacheRequestor, clearCache } from '@/api/requestor'
import type {
    RoleResponse,
    RoleWithPermissionsResponse,
    CreateRoleRequest,
    UpdateRoleRequest,
    GetRolesPageRequest
} from '@zjasjs/types'

// 角色列表缓存键（用于清除缓存）
const ROLES_LIST_CACHE_KEY = '/roles/all'

/**
 * 清除角色列表缓存
 * 在角色数据发生变化后调用此方法以清除缓存，确保后续请求获取最新数据
 *
 * 设计说明：
 * 1. 此方法通过 requestor 模块提供的 clearCache 函数来清除缓存
 * 2. 在角色数据修改操作（创建、更新、删除）成功后会自动调用
 * 3. 如需手动清除缓存，可直接调用此函数
 */
export const clearRolesListCache = () => {
    clearCache(ROLES_LIST_CACHE_KEY)
}

// 获取所有角色（不带权限信息）
export const getAllRoles = () => {
    return cacheRequestor.get<ApiPromise<RoleResponse[]>>(ROLES_LIST_CACHE_KEY)
}

// 分页查询角色（包含权限信息，支持搜索和筛选）
export const queryRoles = (data: GetRolesPageRequest) => {
    return idempotentRequestor.post<ApiPromise<RoleWithPermissionsResponse[]>>('/roles/query', data)
}

// 根据ID获取单个角色
export const getRole = (id: number) => {
    return idempotentRequestor.get<ApiPromise<RoleWithPermissionsResponse>>(`/roles/${id}`)
}

// 创建角色
export const createRole = async (data: CreateRoleRequest) => {
    const result = await idempotentRequestor.post<ApiPromise<RoleResponse>>('/roles', data)
    // 创建成功后清除角色列表缓存
    clearRolesListCache()
    return result
}

// 更新角色信息
export const updateRole = async (id: number, data: Omit<UpdateRoleRequest, 'id'>) => {
    const result = await idempotentRequestor.put<ApiPromise<RoleResponse>>(`/roles/${id}`, data)
    // 更新成功后清除角色列表缓存
    clearRolesListCache()
    return result
}

// 删除角色
export const deleteRole = async (id: number) => {
    const result = await idempotentRequestor.delete<ApiPromise<void>>(`/roles/${id}`)
    // 删除成功后清除角色列表缓存
    clearRolesListCache()
    return result
}

// 获取角色的权限列表
export const getRolePermissions = (roleId: number) => {
    return idempotentRequestor.get<ApiPromise<number[]>>(`/roles/${roleId}/permissions`)
}
