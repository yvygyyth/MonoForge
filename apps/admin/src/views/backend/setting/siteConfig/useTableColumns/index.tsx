import { ref, computed } from 'vue'
import type { TableColumnCtx } from 'element-plus'
import type { VNode } from 'vue'
import type { SiteConfigWithFormResponse } from '@zjasjs/types'
import { formatDateTime } from '/@/utils/format'
import { useTableOperations } from '../useTableOperations'

type ColumnConfig = Omit<Partial<TableColumnCtx<SiteConfigWithFormResponse>>, 'formatter' | 'render'> & {
    prop?: keyof SiteConfigWithFormResponse | 'operations'
    checked?: boolean // 是否显示该列，默认为 true
    formatter?:
        | ((
              row: SiteConfigWithFormResponse,
              column?: TableColumnCtx<SiteConfigWithFormResponse>,
              cellValue?: any,
              index?: number
          ) => string | VNode)
        | ((params: { row: SiteConfigWithFormResponse }) => VNode | string)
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
            label: '配置Key',
            prop: 'key',
            columnKey: 'key',
            checked: true,
            width: 200
        },
        {
            label: '配置值',
            prop: 'value',
            columnKey: 'value',
            checked: true,
            formatter: (row: SiteConfigWithFormResponse) => {
                try {
                    const parsed = JSON.parse(row.value)
                    return JSON.stringify(parsed, null, 2)
                } catch {
                    return row.value
                }
            }
        },
        {
            label: '描述',
            prop: 'description',
            columnKey: 'description',
            checked: true,
            formatter: (row: SiteConfigWithFormResponse) => {
                return row.description || '-'
            }
        },
        {
            label: '创建时间',
            prop: 'created_at',
            columnKey: 'created_at',
            checked: true,
            width: 180,
            formatter: (row: SiteConfigWithFormResponse) => {
                return row.created_at ? formatDateTime(row.created_at) : '-'
            }
        },
        {
            label: '更新时间',
            prop: 'updated_at',
            columnKey: 'updated_at',
            checked: true,
            width: 180,
            formatter: (row: SiteConfigWithFormResponse) => {
                return row.updated_at ? formatDateTime(row.updated_at) : '-'
            }
        },
        {
            label: '操作',
            prop: 'operations',
            columnKey: 'operations',
            checked: true,
            width: 120,
            formatter: ({ row }: { row: SiteConfigWithFormResponse }) => {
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

