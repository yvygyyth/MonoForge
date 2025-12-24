import type { SiteConfigWithFormResponse } from '@zjasjs/types'
import { Modal } from '@/utils/Modal'
import { ref } from 'vue'
import Body from './ModalForm/Body.vue'
import { createModalForm } from '@/components/table/Modal/createModalForm'
import { updateSiteConfigByKey } from '@/api/siteConfig'
import type { UpdateSiteConfigByKeyRequest } from '@zjasjs/types'

export const openEditForm = async (row: SiteConfigWithFormResponse) => {
    return new Promise<void>(async (resolve, reject) => {
        // 服务端返回的value是字符串，需要解析为对象供表单使用
        let parsedValue: unknown
        try {
            parsedValue = JSON.parse(row.value)
        } catch {
            parsedValue = row.value // 如果解析失败，保持原值
        }

        const formData = ref<UpdateSiteConfigByKeyRequest>({
            key: row.key,
            value: parsedValue // 客户端表单中使用对象
        })

        const { close } = Modal.open(
            {
                title: '编辑配置'
            },
            createModalForm<UpdateSiteConfigByKeyRequest>(Body, {
                formData,
                formConfig: row.form_config, // 传递form_config供动态表单组件使用
                onConfirm: async (data) => {
                    // 客户端发送时，value已经是对象，服务端会自动序列化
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
