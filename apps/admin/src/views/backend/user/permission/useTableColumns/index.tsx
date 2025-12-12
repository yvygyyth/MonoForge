import { ref, computed } from 'vue'
import type { PermissionNodeResponse } from '@zjasjs/types'
import { formatDateTime } from '/@/utils/format'
import { getPermissionTypeLabel, getAccessLevelLabel } from '/@/api/permission/maps'

type ColumnConfig = {
    label: string
    prop: keyof PermissionNodeResponse
    width?: number
    minWidth?: number
    align?: 'left' | 'center' | 'right'
    formatter?: (row: PermissionNodeResponse) => string
    showOverflowTooltip?: boolean
    checked?: boolean // 是否显示该列，默认为 true
    [key: string]: any // 允许添加其他任意属性
}

export const useTableColumns = () => {
    const columns = ref<ColumnConfig[]>([
        {
            label: 'ID',
            prop: 'id',
            checked: true
        },
        {
            label: '名称',
            prop: 'name',
            checked: true
        },
        {
            label: '类型',
            prop: 'type',
            checked: true,
            formatter: (row: PermissionNodeResponse) => {
                return getPermissionTypeLabel(row.type)
            }
        },
        {
            label: '访问级别',
            prop: 'access_level',
            checked: true,
            formatter: (row: PermissionNodeResponse) => {
                return getAccessLevelLabel(row.access_level)
            }
        },
        {
            label: '允许的访问级别',
            prop: 'allowed_access_levels',
            checked: true,
            formatter: (row: PermissionNodeResponse) => {
                // allowed_access_levels 是位掩码，需要特殊处理
                // 这里先简单返回，如果需要显示多个级别，可以进一步处理
                return getAccessLevelLabel(row.allowed_access_levels as any)
            }
        },
        {
            label: '创建时间',
            prop: 'created_at',
            checked: true,
            formatter: (row: PermissionNodeResponse) => {
                return formatDateTime(row.created_at)
            }
        }
    ])

    const rendererColumns = computed(() => {
        return columns.value
            .filter((item) => item.checked !== false) // 过滤掉 checked 为 false 的列
            .map((item) => {
                // 解构出 checked 属性，不传递给 el-table-column
                const { checked, formatter, ...restProps } = item
                return {
                    ...restProps, // 保留所有其他属性
                    formatter: formatter // 保留 formatter，Element Plus 的 el-table-column 支持 formatter
                }
            })
    })

    return {
        columns,
        rendererColumns
    }
}
