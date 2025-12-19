import { ref, computed } from 'vue'
import type { TableColumnCtx } from 'element-plus'
import type { VNode } from 'vue'
import type { UserResponse } from '@zjasjs/types'
import { formatDateTime } from '/@/utils/format'
import { UserEnabledStatus } from '@zjasjs/types'
import { useTableOperations } from '../useTableOperations'

type ColumnConfig = Omit<Partial<TableColumnCtx<UserResponse>>, 'formatter' | 'render'> & {
    prop?: keyof UserResponse | 'operations' | 'nickname' | 'roleNames'
    checked?: boolean // 是否显示该列，默认为 true
    formatter?:
        | ((
              row: UserResponse,
              column?: TableColumnCtx<UserResponse>,
              cellValue?: any,
              index?: number
          ) => string | VNode)
        | ((params: { row: UserResponse }) => VNode | string)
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
            label: '账户名',
            prop: 'account',
            columnKey: 'account',
            checked: true
        },
        {
            label: '昵称',
            prop: 'nickname',
            columnKey: 'nickname',
            checked: true,
            formatter: (row: UserResponse) => {
                return row.user_info?.nickname || '-'
            }
        },
        {
            label: '邮箱',
            prop: 'email',
            columnKey: 'email',
            checked: true
        },
        {
            label: '手机号',
            prop: 'phone',
            columnKey: 'phone',
            checked: true
        },
        {
            label: '状态',
            prop: 'is_enabled',
            columnKey: 'is_enabled',
            checked: true,
            formatter: (row: UserResponse) => {
                return row.is_enabled === UserEnabledStatus.ENABLED ? '启用' : '禁用'
            }
        },
        {
            label: '创建时间',
            prop: 'created_at',
            columnKey: 'created_at',
            checked: true,
            width: 180,
            formatter: (row: UserResponse) => {
                // UserResponse 中没有 created_at，需要从其他地方获取
                // 这里先返回空，后续可以根据实际数据结构调整
                return '-'
            }
        },
        {
            label: '操作',
            prop: 'operations',
            columnKey: 'operations',
            checked: true,
            width: 200,
            formatter: (row: UserResponse) => {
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

