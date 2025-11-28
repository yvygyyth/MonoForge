import { createRequestor, idempotent } from '@net-vert/core'
import type { LoginParams, LoginReturn } from './type'

const requestor = createRequestor({
    extensions: [
        idempotent(),              // 防止并发重复请求
    ]
})


export const login = (data: LoginParams) => {
    return requestor.post<ApiPromise<LoginReturn>>('/users/login', data)
}


export * from './type'