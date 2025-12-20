import { idempotentRequestor, cacheRequestor, clearCache } from '@/api/requestor'
import type {
    UserInfoResponse,
    UserResponse,
    CreateUserRequest,
    UpdateUserRequest,
    ChangePasswordByIdRequest,
    QueryUsersRequest,
    SetUserRolesRequest
} from '@zjasjs/types'

// 用户信息列表缓存键（用于清除缓存）
const USER_INFO_LIST_CACHE_KEY = '/users/info/all'

/**
 * 清除用户信息列表缓存
 * 在用户数据发生变化后调用此方法以清除缓存，确保后续请求获取最新数据
 *
 * 设计说明：
 * 1. 此方法通过 requestor 模块提供的 clearCache 函数来清除缓存
 * 2. 在用户数据修改操作（创建、更新、删除）成功后会自动调用
 * 3. 如需手动清除缓存，可直接调用此函数
 */
export const clearUserInfoListCache = () => {
    clearCache(USER_INFO_LIST_CACHE_KEY)
}

// 创建用户
export const createUser = async (data: CreateUserRequest) => {
    const result = await idempotentRequestor.post<ApiPromise<UserResponse>>('/users/create', data)
    // 创建成功后清除用户信息列表缓存
    clearUserInfoListCache()
    return result
}

// 更新用户信息
export const updateUser = async (data: UpdateUserRequest) => {
    const result = await idempotentRequestor.put<ApiPromise<UserResponse>>(`/users/update/${data.id}`, data)
    // 更新成功后清除用户信息列表缓存
    clearUserInfoListCache()
    return result
}

// 根据ID修改用户密码
export const changePasswordById = (id: number, data: ChangePasswordByIdRequest) => {
    return idempotentRequestor.put<ApiPromise<void>>(`/users/${id}/change-password`, data)
}

// 删除用户
export const deleteUser = async (id: number) => {
    const result = await idempotentRequestor.delete<ApiPromise<void>>(`/users/${id}`)
    // 删除成功后清除用户信息列表缓存
    clearUserInfoListCache()
    return result
}

// 设置用户角色
export const setUserRoles = (id: number, data: SetUserRolesRequest) => {
    return idempotentRequestor.put<ApiPromise<void>>(`/users/${id}/roles`, data)
}

// 查询用户列表（支持分页和筛选）
export const queryUsers = (data: QueryUsersRequest) => {
    return idempotentRequestor.post<ApiPromise<UserResponse[]>>('/users/query', data)
}

// 获取所有用户信息（只查询 user_info 表）
export const getAllUserInfo = () => {
    return cacheRequestor.get<ApiPromise<UserInfoResponse[]>>(USER_INFO_LIST_CACHE_KEY)
}

// 根据ID获取单个用户
export const getUser = (id: number) => {
    return idempotentRequestor.get<ApiPromise<UserResponse>>(`/users/${id}`)
}
