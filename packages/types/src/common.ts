import { z } from 'zod'

/**
 * 通用校验 Schema
 * 用于跨模块的通用数据验证
 */

// URL 参数中的 ID 验证（支持字符串和数字，用于路由参数）
// 因为 URL 参数通常是字符串，需要转换为数字
export const idParamSchema = z.preprocess((val) => {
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
// 支持 undefined 或包含两个元素的数组，数组元素可以是数字、字符串或 null
// 字符串会自动转换为数字（如果不是 NaN），否则转为 null
export const timeRangeSchema = z.preprocess(
    (val) => {
        // 如果是 undefined，直接返回
        if (val === undefined || val === null) {
            return undefined
        }
        // 如果不是数组，返回 undefined
        if (!Array.isArray(val)) {
            return undefined
        }
        // 处理数组的前两个元素
        const processed = val.slice(0, 2).map((item) => {
            if (item === null || item === undefined) {
                return null
            }
            if (typeof item === 'string') {
                const num = Number(item)
                return Number.isNaN(num) ? null : num
            }
            if (typeof item === 'number') {
                return item
            }
            return null
        })

        return processed
    },
    z.tuple([z.union([z.number(), z.null()]), z.union([z.number(), z.null()])]).optional()
)

// 时间范围类型
export type TimeRange = z.infer<typeof timeRangeSchema>
