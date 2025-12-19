import type { PermissionNodeResponse } from '@zjasjs/types'

// 行 class 前缀，用于唯一标识每一行
export const ROW_CLASS_PREFIX = 'permission-row'

/**
 * 创建行的唯一 class 名称，用于标识每一行
 */
export const createRowClassName = (data: { row: PermissionNodeResponse; rowIndex: number }) => {
    const { row } = data
    // 返回包含 id 的唯一 class，格式：permission-row-{id}
    return `${ROW_CLASS_PREFIX}-${row.id}`
}
