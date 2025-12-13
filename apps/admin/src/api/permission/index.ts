import { createRequestor, idempotent } from '@net-vert/core'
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

const requestor = createRequestor({
    extensions: [idempotent()]
})

// 获取完整权限树
export const getPermissionTree = () => {
    return requestor.get<ApiPromise<PermissionTreeResponse[]>>('/permissions/tree')
}

// 获取权限节点（根据 pid）
export const getPermissionNodes = (data: GetPermissionNodesRequest) => {
    return requestor.post<ApiPromise<PermissionNodeResponse[]>>('/permissions/nodes', data)
}

// 获取单个权限
export const getPermissionById = (id: number) => {
    return requestor.get<ApiPromise<PermissionAnyResponse>>(`/permissions/${id}`)
}

// 创建权限
export const createPermission = (data: CreatePermissionRequest) => {
    return requestor.post<ApiPromise<PermissionAnyResponse>>('/permissions', data)
}

// 更新权限
export const updatePermission = (id: number, data: Omit<UpdatePermissionRequest, 'id'>) => {
    return requestor.put<ApiPromise<PermissionAnyResponse>>(`/permissions/${id}`, data)
}

// 删除权限
export const deletePermission = (id: number) => {
    return requestor.delete<ApiPromise<boolean>>(`/permissions/${id}`)
}

// 批量获取权限
export const getPermissionsByIds = (data: GetPermissionsByIdsRequest) => {
    return requestor.post<ApiPromise<PermissionAnyResponse[]>>('/permissions/batch', data)
}

// 更新权限排序
export const updatePermissionSort = (data: UpdatePermissionSortRequest) => {
    return requestor.put<ApiPromise<PermissionAnyResponse>>('/permissions/sort', data)
}

export * from './maps'
