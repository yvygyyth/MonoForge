import type { Ref } from 'vue'

/**
 * 模态框表单属性类型（泛型）
 */
export interface ModalFormProps<T> {
    formData: Ref<T>
    onConfirm: (data: T) => Promise<void>
    onCancel: () => void
}

/**
 * 表单组件实例接口
 */
export interface FormComponentInstance {
    validate: () => Promise<void>
}
