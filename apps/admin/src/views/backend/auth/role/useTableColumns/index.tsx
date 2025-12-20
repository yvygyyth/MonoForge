import { ref, computed } from 'vue'
import type { TableColumnCtx } from 'element-plus'
import type { VNode } from 'vue'
import type { RoleWithPermissionsResponse } from '@zjasjs/types'
import { formatDateTime } from '/@/utils/format'
import { useTableOperations } from '../useTableOperations'

type ColumnConfig = Omit<Partial<TableColumnCtx<RoleWithPermissionsResponse>>, 'formatter' | 'render'> & {
    prop?: keyof RoleWithPermissionsResponse | 'operations' | 'permissionNames'
    checked?: boolean // 是否显示该列，默认为 true
    formatter?:
        | ((
              row: RoleWithPermissionsResponse,
              column?: TableColumnCtx<RoleWithPermissionsResponse>,
              cellValue?: any,
              index?: number
          ) => string | VNode)
        | ((params: { row: RoleWithPermissionsResponse }) => VNode | string)
}

export const useTableColumns = () => {
    const { operationColumnRender } = useTableOperations()

    const columns = ref<ColumnConfig[]>([
        {
            label: 'ID',
            prop: 'id',
            columnKey: 'id',
            checked: true,
            width: 80
        },
        {
            label: '角色名称',
            prop: 'name',
            columnKey: 'name',
            checked: true
        },
        {
            label: '描述',
            prop: 'description',
            columnKey: 'description',
            checked: true,
            formatter: (row: RoleWithPermissionsResponse) => {
                return row.description || '-'
            }
        },
        {
            label: '创建时间',
            prop: 'created_at',
            columnKey: 'created_at',
            checked: true,
            width: 180,
            formatter: (row: RoleWithPermissionsResponse) => {
                return row.created_at ? formatDateTime(row.created_at) : '-'
            }
        },
        {
            label: '操作',
            prop: 'operations',
            columnKey: 'operations',
            checked: true,
            width: 250,
            formatter: (row: RoleWithPermissionsResponse) => {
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

