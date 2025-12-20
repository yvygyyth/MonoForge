import { ref, type Component } from 'vue'
import ModalFooter from '@/components/table/Footer/index.vue'
import type { ModalFormProps, FormComponentInstance } from './type'

/**
 * 创建模态框表单的通用函数
 * @param ModalBody - 表单主体组件
 * @param props - 表单属性
 * @returns 模态框插槽对象
 */
export function createModalForm<T>(ModalBody: Component, props: ModalFormProps<T> & Record<string, any>) {
    const { formData, onConfirm, onCancel, ...rest } = props

    // 创建 ref 来访问 ModalBody 的 validate 方法
    const bodyRef = ref<FormComponentInstance>()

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
            const BodyComponent = ModalBody as any
            return (
                <BodyComponent
                    ref={bodyRef}
                    formData={formData.value}
                    onUpdate:formData={(value: T) => {
                        formData.value = value
                    }}
                    {...rest}
                />
            )
        },
        footer: () => {
            // 在插槽函数内部创建 vnode，确保有正确的上下文
            return <ModalFooter onConfirm={handleConfirm} onCancel={onCancel} />
        }
    }
}
