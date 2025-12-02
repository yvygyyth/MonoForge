import { z } from 'zod'

/**
 * 通用校验 Schema
 * 用于跨模块的通用数据验证
 */

// ID 验证（支持字符串和数字）
export const idSchema = z.preprocess((val) => {
    if (typeof val === 'string') {
        const num = Number(val)
        return Number.isNaN(num) ? val : num
    }
    return val
}, z.number().positive('ID must be a positive number'))

// 分页验证 Schema
export const paginationSchema = z.object({
    page: z.number().min(1).default(1),
    limit: z.number().min(1).max(100).default(20)
})

// 分页类型
export type Pagination = z.infer<typeof paginationSchema>

// 时间范围验证 Schema（用于查询时间范围）
export const timeRangeSchema = z
    .array(z.union([z.number(), z.string(), z.null()]))
    .max(2)
    .optional()

// 时间范围类型
export type TimeRange = z.infer<typeof timeRangeSchema>
