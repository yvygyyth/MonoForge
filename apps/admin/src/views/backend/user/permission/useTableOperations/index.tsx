import { ref, h } from 'vue'
import { ElButton, ElPopconfirm, ElIcon } from 'element-plus'
import { Plus, Edit, Delete, Rank } from '@element-plus/icons-vue'
import type { PermissionNodeResponse } from '@zjasjs/types'
import { useHandlers } from './useHandlers'
import { HANDLE_BUTTON_CLASS } from '../useDragSort'

export const useTableOperations = () => {
    const { addChildOk, editOk, deleteOk } = useHandlers()

    const operations = ref([
        {
            permission: '拖拽排序',
            render: ({ row }: { row: PermissionNodeResponse }) => {
                return (
                    <ElButton
                        type="primary"
                        class={HANDLE_BUTTON_CLASS}
                        icon={Rank}
                        data-row-pid={row.pid}
                        data-row-id={row.id}
                    />
                )
            }
        },
        {
            permission: '添加子权限',
            render: ({ row }: { row: PermissionNodeResponse }) => {
                return <ElButton type="primary" onClick={() => addChildOk(row)} icon={Plus} />
            }
        },
        {
            permission: '编辑',
            render: ({ row }: { row: PermissionNodeResponse }) => {
                return <ElButton type="primary" onClick={() => editOk(row)} icon={Edit} />
            }
        },
        {
            permission: '删除',
            render: ({ row }: { row: PermissionNodeResponse }) => {
                return (
                    <ElPopconfirm
                        title="确定删除吗？"
                        onConfirm={() => deleteOk(row)}
                        v-slots={{ reference: () => <ElButton type="danger" icon={Delete} /> }}
                    />
                )
            }
        }
    ])

    const operationColumnRender = (row: PermissionNodeResponse) => {
        return (
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                {operations.value.map((item) => item.render({ row }))}
            </div>
        )
    }

    return {
        operations,
        operationColumnRender
    }
}
