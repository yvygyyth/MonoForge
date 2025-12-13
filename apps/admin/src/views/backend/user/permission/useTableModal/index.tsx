import type { PermissionNodeResponse, CreatePermissionRequest } from '@zjasjs/types'
import { Modal } from '@/utils/Modal'
import { ref } from 'vue'
import { PermissionType, AccessLevel } from '@zjasjs/types'
import ModalForm from './ModalForm/index.vue'

export const openAddForm = (pid: number | null) => {
    return new Promise((resolve, reject) => {
        const formData = ref<CreatePermissionRequest>({
            name: '',
            type: PermissionType.MENU,
            access_level: AccessLevel.PRIVATE,
            sort: 0,
            pid
        })
        const { close } = Modal.open(
            {
                title: '添加权限'
            },
            {
                default: <ModalForm formData={formData.value} />
            }
        )
    })
}
