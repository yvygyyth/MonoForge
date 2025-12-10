import { createRequestor, idempotent } from '@net-vert/core'
import type { LoginRequest, LoginResponse, UserInfoResponse } from '@zjasjs/types'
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
export const getMyProfile = () => {
    return requestor.get<ApiPromise<UserInfoResponse>>('/users/my-info')
}
