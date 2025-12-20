import type { SiteConfigWithFormResponse } from '@zjasjs/types'
import { Modal } from '@/utils/Modal'
import { ref } from 'vue'
import Body from './ModalForm/Body.vue'
import { createModalForm } from '@/components/table/Modal/createModalForm'
import { updateSiteConfigByKey } from '@/api/siteConfig'
import type { UpdateSiteConfigByKeyRequest } from '@zjasjs/types'

export const openEditForm = async (row: SiteConfigWithFormResponse) => {
    return new Promise<void>(async (resolve, reject) => {
        const formData = ref<UpdateSiteConfigByKeyRequest>({
            key: row.key,
            value: row.value
        })

        const { close } = Modal.open(
            {
                title: '编辑配置'
            },
            createModalForm<UpdateSiteConfigByKeyRequest>(Body, {
                formData,
                formConfig: row.form_config, // 传递form_config供动态表单组件使用
                onConfirm: async (data) => {
                    await updateSiteConfigByKey(data.key, { value: data.value })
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

