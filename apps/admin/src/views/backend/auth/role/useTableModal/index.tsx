import type { CreateRoleRequest, UpdateRoleRequest, RoleWithPermissionsResponse } from '@zjasjs/types'
import { Modal } from '@/utils/Modal'
import { ref } from 'vue'
import Body from './ModalForm/Body.vue'
import { createModalForm } from '@/components/table/Modal/createModalForm'
import { createRole, updateRole } from '@/api/role'
import { getRolePermissions } from '@/api/role'

export const openAddForm = () => {
    return new Promise<void>((resolve, reject) => {
        const formData = ref<CreateRoleRequest>({
            name: '',
            description: null,
            permissionIds: []
        })

        const { close } = Modal.open(
            {
                title: '添加角色'
            },
            createModalForm<CreateRoleRequest>(Body, {
                formData,
                onConfirm: async (data) => {
                    await createRole(data)
                    resolve()
                    close()
                },
                onCancel: () => {
                    reject(new Error('用户取消'))
                    close()
                }
            })
        )
    })
}

export const openEditForm = async (row: RoleWithPermissionsResponse) => {
    return new Promise<void>(async (resolve, reject) => {
        const formData = ref<UpdateRoleRequest>({
            id: row.id,
            name: row.name,
            description: row.description || null,
            permissionIds: row.permissionIds || []
        })

        const { close } = Modal.open(
            {
                title: '编辑角色'
            },
            createModalForm<UpdateRoleRequest>(Body, {
                formData,
                onConfirm: async (data) => {
                    const { id, ...updateData } = data
                    await updateRole(id, updateData)
                    resolve()
                    close()
                },
                onCancel: () => {
                    reject(new Error('用户取消'))
                    close()
                }
            })
        )
    })
}
