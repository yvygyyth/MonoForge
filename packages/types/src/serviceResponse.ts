import { StatusCodes } from 'http-status-codes'
import { z } from 'zod'

/**
 * API 响应接口
 */
export interface ApiResponse<T = any> {
    code: number
    data: T
    count?: number
    msg: string
}

/**
 * 服务响应类
 * 用于统一 API 响应格式
 */
export class ServiceResponse<T = null> {
    readonly code: number
    readonly msg: string
    readonly data: T
    readonly count?: number

    private constructor(code: number, msg: string, data: T, count?: number) {
        this.code = code
        this.msg = msg
        this.data = data
        this.count = count
    }

    static success<T>(msg: string, data: T, code: number = StatusCodes.OK, count?: number) {
        return new ServiceResponse(code, msg, data, count)
    }

    static failure<T>(msg: string, data: T, code: number = StatusCodes.BAD_REQUEST) {
        return new ServiceResponse(code, msg, data)
    }
}

/**
 * ServiceResponse 的 Zod Schema 工厂函数
 * 用于 OpenAPI 文档生成和请求验证
 */
export const ServiceResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
    z.object({
        code: z.number(),
        data: dataSchema.optional(),
        count: z.number().optional(),
        msg: z.string()
    })
