import { ref } from 'vue'
import { ElButton, ElPopconfirm, ElIcon } from 'element-plus'
import { Edit, Delete } from '@element-plus/icons-vue'
import type { RoleWithPermissionsResponse } from '@zjasjs/types'
import { useHandlers } from './useHandlers'

export const useTableOperations = () => {
    const { editOk, deleteOk } = useHandlers()

    const operations = ref([
        {
            permission: '编辑',
            render: ({ row }: { row: RoleWithPermissionsResponse }) => {
                return <ElButton type="primary" onClick={() => editOk(row)} icon={Edit} />
            }
        },
        {
            permission: '删除',
            render: ({ row }: { row: RoleWithPermissionsResponse }) => {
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

    const operationColumnRender = (row: RoleWithPermissionsResponse) => {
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

