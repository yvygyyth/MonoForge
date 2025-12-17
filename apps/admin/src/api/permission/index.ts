import { idempotentRequestor, cacheRequestor, clearCache } from '@/api/requestor'
import type {
    PermissionTreeResponse,
    PermissionNodeResponse,
    PermissionAnyResponse,
    CreatePermissionRequest,
    UpdatePermissionRequest,
    GetPermissionNodesRequest,
    GetPermissionsByIdsRequest,
    UpdatePermissionSortRequest
} from '@zjasjs/types'

// 权限树缓存键（用于清除缓存）
const PERMISSION_TREE_CACHE_KEY = '/permissions/tree'

/**
 * 清除权限树缓存
 * 在权限数据发生变化后调用此方法以清除缓存，确保后续请求获取最新数据
 *
 * 设计说明：
 * 1. 此方法通过 requestor 模块提供的 clearCache 函数来清除缓存
 * 2. 在权限数据修改操作（创建、更新、删除、排序）成功后会自动调用
 * 3. 如需手动清除缓存，可直接调用此函数
 */
export const clearPermissionTreeCache = () => {
    clearCache(PERMISSION_TREE_CACHE_KEY)
}

// 获取完整权限树
export const getPermissionTree = () => {
    return cacheRequestor.get<ApiPromise<PermissionTreeResponse[]>>(PERMISSION_TREE_CACHE_KEY)
}

// 获取权限节点（根据 pid）
export const getPermissionNodes = (data: GetPermissionNodesRequest) => {
    return idempotentRequestor.post<ApiPromise<PermissionNodeResponse[]>>('/permissions/nodes', data)
}

// 获取单个权限
export const getPermissionById = (id: number) => {
    return idempotentRequestor.get<ApiPromise<PermissionAnyResponse>>(`/permissions/${id}`)
}

// 创建权限
export const createPermission = async (data: CreatePermissionRequest) => {
    const result = await idempotentRequestor.post<ApiPromise<PermissionAnyResponse>>('/permissions', data)
    // 创建成功后清除权限树缓存
    clearPermissionTreeCache()
    return result
}

// 更新权限
export const updatePermission = async (id: number, data: Omit<UpdatePermissionRequest, 'id'>) => {
    const result = await idempotentRequestor.put<ApiPromise<PermissionAnyResponse>>(`/permissions/${id}`, data)
    // 更新成功后清除权限树缓存
    clearPermissionTreeCache()
    return result
}

// 删除权限
export const deletePermission = async (id: number) => {
    const result = await idempotentRequestor.delete<ApiPromise<boolean>>(`/permissions/${id}`)
    // 删除成功后清除权限树缓存
    clearPermissionTreeCache()
    return result
}

// 批量获取权限
export const getPermissionsByIds = (data: GetPermissionsByIdsRequest) => {
    return idempotentRequestor.post<ApiPromise<PermissionAnyResponse[]>>('/permissions/batch', data)
}

// 更新权限排序
export const updatePermissionSort = async (data: UpdatePermissionSortRequest) => {
    const result = await idempotentRequestor.put<ApiPromise<PermissionAnyResponse>>('/permissions/sort', data)
    // 排序更新成功后清除权限树缓存
    clearPermissionTreeCache()
    return result
}

// 更新权限位置（更新权限的父节点和排序位置）
export const updatePermissionPosition = async (data: UpdatePermissionSortRequest) => {
    const result = await idempotentRequestor.put<ApiPromise<PermissionAnyResponse>>('/permissions/sort', data)
    // 位置更新成功后清除权限树缓存
    clearPermissionTreeCache()
    return result
}

export * from './maps'
