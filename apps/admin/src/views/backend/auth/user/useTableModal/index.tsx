import type { CreateUserRequest, UpdateUserRequest, UserResponse } from '@zjasjs/types'
import { Modal } from '@/utils/Modal'
import { ref } from 'vue'
import { UserEnabledStatus } from '@zjasjs/types'
import AddBody from './ModalForm/AddBody.vue'
import EditBody from './ModalForm/EditBody.vue'
import { createModalForm } from '@/components/table/Modal/createModalForm'
import { createUser, updateUser } from '@/api/user'

export const openAddForm = () => {
    return new Promise<void>((resolve, reject) => {
        const formData = ref<CreateUserRequest>({
            account: '',
            password: '',
            email: null,
            phone: null,
            nickname: '',
            is_enabled: UserEnabledStatus.ENABLED,
            roleIds: []
        })

        const { close } = Modal.open(
            {
                title: '添加用户'
            },
            createModalForm<CreateUserRequest>(AddBody, {
                formData,
                onConfirm: async (data) => {
                    await createUser(data)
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

export const openEditForm = (row: UserResponse) => {
    return new Promise<void>((resolve, reject) => {
        const formData = ref<UpdateUserRequest>({
            id: row.id,
            account: row.account,
            email: row.email,
            phone: row.phone,
            nickname: row.user_info?.nickname || '',
            is_enabled: row.is_enabled
        })

        const { close } = Modal.open(
            {
                title: '编辑用户'
            },
            createModalForm<UpdateUserRequest>(EditBody, {
                formData,
                onConfirm: async (data) => {
                    await updateUser(data)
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
