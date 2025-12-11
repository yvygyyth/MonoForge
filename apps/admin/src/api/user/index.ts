import { createRequestor, idempotent } from '@net-vert/core'
import type {
    UserInfoResponse,
    UserResponse,
    CreateUserRequest,
    UpdateUserRequest,
    ChangePasswordByIdRequest,
    QueryUsersRequest,
    SetUserRolesRequest
} from '@zjasjs/types'

const requestor = createRequestor({
    extensions: [
        idempotent() // 防止并发重复请求
    ]
})

// 创建用户
export const createUser = (data: CreateUserRequest) => {
    return requestor.post<ApiPromise<UserResponse>>('/users/create', data)
}

// 更新用户信息
export const updateUser = (data: UpdateUserRequest) => {
    return requestor.put<ApiPromise<UserResponse>>(`/users/update/${data.id}`, data)
}

// 根据ID修改用户密码
export const changePasswordById = (id: number, data: ChangePasswordByIdRequest) => {
    return requestor.put<ApiPromise<void>>(`/users/${id}/change-password`, data)
}

// 删除用户
export const deleteUser = (id: number) => {
    return requestor.delete<ApiPromise<void>>(`/users/${id}`)
}

// 设置用户角色
export const setUserRoles = (id: number, data: SetUserRolesRequest) => {
    return requestor.put<ApiPromise<void>>(`/users/${id}/roles`, data)
}

// 查询用户列表（支持分页和筛选）
export const queryUsers = (data: QueryUsersRequest) => {
    return requestor.post<ApiPromise<UserResponse[]>>('/users/query', data)
}

// 获取所有用户信息（只查询 user_info 表）
export const getAllUserInfo = () => {
    return requestor.get<ApiPromise<UserInfoResponse[]>>('/users/info/all')
}

// 根据ID获取单个用户
export const getUser = (id: number) => {
    return requestor.get<ApiPromise<UserResponse>>(`/users/${id}`)
}
