import { ref, type Ref } from 'vue'
import ModalBody from './body.vue'
import ModalFooter from '@/components/table/Footer/index.vue'
import type { CreateUserRequest, UpdateUserRequest } from '@zjasjs/types'

type FormData = CreateUserRequest | UpdateUserRequest

interface ModalFormProps {
    formData: Ref<FormData>
    onConfirm: (data: FormData) => Promise<void>
    onCancel: () => void
}

export const ModalForm = (props: ModalFormProps) => {
    const { formData, onConfirm, onCancel } = props

    // 创建 ref 来访问 ModalBody 的 validate 方法
    const bodyRef = ref<InstanceType<typeof ModalBody>>()

    // 处理确认逻辑
    const handleConfirm = async () => {
        if (!bodyRef.value) return

        try {
            // 调用 ModalBody 的 validate 方法
            await bodyRef.value.validate()

            // 校验通过，调用 onConfirm
            await onConfirm(formData.value)
        } catch (error) {
            // 校验失败，不执行任何操作
            console.error('表单校验失败:', error)
        }
    }

    return {
        default: () => {
            // 在插槽函数内部创建 vnode，确保有正确的上下文
            return (
                <ModalBody
                    ref={bodyRef}
                    formData={formData.value}
                    onUpdate:formData={(value: FormData) => {
                        formData.value = value
                    }}
                />
            )
        },
        footer: () => {
            // 在插槽函数内部创建 vnode，确保有正确的上下文
            return <ModalFooter onConfirm={handleConfirm} onCancel={onCancel} />
        }
    }
}

