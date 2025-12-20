import { ref, h } from 'vue'
import { ElButton, ElPopconfirm, ElIcon } from 'element-plus'
import { Edit, Delete, Lock, User } from '@element-plus/icons-vue'
import type { UserResponse } from '@zjasjs/types'
import { useHandlers } from './useHandlers'

export const useTableOperations = () => {
    const { editOk, deleteOk, changePasswordOk, setRolesOk } = useHandlers()

    const operations = ref([
        {
            permission: '编辑',
            render: ({ row }: { row: UserResponse }) => {
                return <ElButton type="primary" onClick={() => editOk(row)} icon={Edit} />
            }
        },
        {
            permission: '修改密码',
            render: ({ row }: { row: UserResponse }) => {
                return <ElButton type="warning" onClick={() => changePasswordOk(row)} icon={Lock} />
            }
        },
        {
            permission: '授权角色',
            render: ({ row }: { row: UserResponse }) => {
                return <ElButton type="success" onClick={() => setRolesOk(row)} icon={User} />
            }
        },
        {
            permission: '删除',
            render: ({ row }: { row: UserResponse }) => {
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

    const operationColumnRender = (row: UserResponse) => {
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
