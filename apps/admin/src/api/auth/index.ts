import { createRequestor, idempotent } from '@net-vert/core'
import type {
    LoginRequest,
    LoginResponse,
    UserResponse,
    ChangePasswordRequest,
    UpdateMyInfoRequest,
    PermissionAnyResponse
} from '@zjasjs/types'

const requestor = createRequestor({
    extensions: [
        idempotent() // 防止并发重复请求
    ]
})

// 登录
export const login = (data: LoginRequest) => {
    return requestor.post<ApiPromise<LoginResponse>>('/users/login', data)
}

// 获取当前登录用户信息
export const getMyUser = () => {
    return requestor.get<ApiPromise<UserResponse>>('/users/my-user')
}

// 更新当前用户信息
export const updateMyInfo = (data: UpdateMyInfoRequest) => {
    return requestor.put<ApiPromise<UserResponse>>('/users/my-user', data)
}

// 修改当前用户密码
export const changeMyPassword = (data: ChangePasswordRequest) => {
    return requestor.put<ApiPromise<void>>('/users/change-password', data)
}

// 获取当前用户权限列表
export const getMyPermissions = () => {
    return requestor.get<ApiPromise<PermissionAnyResponse[]>>('/permissions/my-permissions')
}
