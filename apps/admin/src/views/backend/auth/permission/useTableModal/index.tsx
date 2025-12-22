import type { CreatePermissionRequest, PermissionNodeResponse } from '@zjasjs/types'
import { Modal } from '@/utils/Modal'
import { ref } from 'vue'
import { PermissionType, AccessLevel, Enabled, PermissionMetaMeau } from '@zjasjs/types'
import ModalBody from './ModalForm/body.vue'
import { createModalForm } from '@/components/table/Modal/createModalForm'
import { createPermission, updatePermission } from '@/api/permission'

export const openAddForm = (row?: PermissionNodeResponse) => {
    return new Promise<number | null>((resolve, reject) => {
        // let meta: PermissionMetaMeau | null = null
        // if (row?.meta) {
        //     try {
        //         meta = typeof row.meta === 'string' ? JSON.parse(row.meta) : row.meta
        //     } catch {
        //         meta = null
        //     }
        // }
        const formData = ref<CreatePermissionRequest>({
            name: '',
            code: row?.code || '',
            type: PermissionType.MENU,
            access_level: AccessLevel.PRIVATE,
            sort: 0,
            enabled: Enabled.ENABLED,
            pid: row?.id || null
            // meta: {
            //     path: meta?.path
            // }
        })

        const { close } = Modal.open(
            {
                title: '添加权限'
            },
            createModalForm<CreatePermissionRequest>(ModalBody, {
                formData,
                onConfirm: async (data) => {
                    await createPermission(data)
                    resolve(data.pid)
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

export const openEditForm = (row: PermissionNodeResponse) => {
    return new Promise<number | null>((resolve, reject) => {
        // 解析 meta，如果是字符串则尝试解析为对象
        let meta: CreatePermissionRequest['meta'] = undefined
        if (row.meta) {
            try {
                meta = typeof row.meta === 'string' ? JSON.parse(row.meta) : row.meta
            } catch {
                meta = undefined
            }
        }

        const formData = ref<CreatePermissionRequest>({
            name: row.name,
            code: row.code,
            type: row.type,
            access_level: row.access_level,
            sort: row.sort,
            pid: row.pid,
            enabled: row.enabled,
            meta
        })

        const { close } = Modal.open(
            {
                title: '编辑权限'
            },
            createModalForm<CreatePermissionRequest>(ModalBody, {
                formData,
                onConfirm: async (data) => {
                    await updatePermission(row.id, data)
                    resolve(data.pid)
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
