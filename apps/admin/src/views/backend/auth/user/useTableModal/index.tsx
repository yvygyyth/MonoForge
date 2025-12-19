import type { CreateUserRequest, UpdateUserRequest, UserResponse } from '@zjasjs/types'
import { Modal } from '@/utils/Modal'
import { ref } from 'vue'
import { UserEnabledStatus } from '@zjasjs/types'
import { ModalForm } from './ModalForm/index'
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
            ModalForm({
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
            is_enabled: row.is_enabled,
            roleIds: row.roleIds || []
        })

        const { close } = Modal.open(
            {
                title: '编辑用户'
            },
            ModalForm({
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

