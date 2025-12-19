import { ref, computed } from 'vue'
import type { TableColumnCtx } from 'element-plus'
import type { VNode } from 'vue'
import type { PermissionNodeResponse } from '@zjasjs/types'
import { formatDateTime } from '/@/utils/format'
import { PERMISSION_TYPE_MAP, ACCESS_LEVEL_MAP } from '/@/api/permission/maps'
import { useTableOperations } from '../useTableOperations'

type ColumnConfig = Omit<Partial<TableColumnCtx<PermissionNodeResponse>>, 'formatter' | 'render'> & {
    prop?: keyof PermissionNodeResponse | 'operations'
    checked?: boolean // 是否显示该列，默认为 true
    formatter?:
        | ((
              row: PermissionNodeResponse,
              column?: TableColumnCtx<PermissionNodeResponse>,
              cellValue?: any,
              index?: number
          ) => string | VNode)
        | ((params: { row: PermissionNodeResponse }) => VNode | string)
}

export const useTableColumns = () => {
    const { operationColumnRender } = useTableOperations()

    const columns = ref<ColumnConfig[]>([
        {
            label: 'ID',
            prop: 'id',
            columnKey: 'id',
            checked: true
        },
        {
            label: '名称',
            prop: 'name',
            columnKey: 'name',
            checked: true
        },
        {
            label: '类型',
            prop: 'type',
            columnKey: 'type',
            checked: true,
            formatter: (row: PermissionNodeResponse) => {
                return PERMISSION_TYPE_MAP.get(row.type) || ''
            }
        },
        {
            label: '访问级别',
            prop: 'access_level',
            columnKey: 'access_level',
            checked: true,
            formatter: (row: PermissionNodeResponse) => {
                return ACCESS_LEVEL_MAP.get(row.access_level) || ''
            }
        },
        {
            label: '创建时间',
            prop: 'created_at',
            columnKey: 'created_at',
            checked: true,
            formatter: (row: PermissionNodeResponse) => {
                return formatDateTime(row.created_at)
            }
        },
        {
            label: '操作',
            prop: 'operations',
            columnKey: 'operations',
            checked: true,
            formatter: (row: PermissionNodeResponse) => {
                return operationColumnRender(row)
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
