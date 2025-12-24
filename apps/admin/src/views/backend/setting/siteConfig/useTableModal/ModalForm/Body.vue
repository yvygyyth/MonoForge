<template>
    <el-form ref="formRef" :model="formData" :rules="formRules" :validate-on-rule-change="false">
        <FormItem
            v-for="field in formFields"
            :key="field.field"
            :type="getInputType(field.type)"
            :label="field.label"
            :prop="`value.${field.field}`"
            :placeholder="field.placeholder || ''"
            :tip="field.description"
            :model-value="getFieldValue(field.field)"
            @update:model-value="updateFieldValue(field.field, $event)"
        />
    </el-form>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import type { UpdateSiteConfigByKeyRequest, DynamicFormConfig, FormFieldConfig } from '@zjasjs/types'
import { FormFieldType } from '@zjasjs/types'
import { useVModel } from '@vueuse/core'
import FormItem from '/@/components/formItem/index.vue'

const props = defineProps<{
    formData: UpdateSiteConfigByKeyRequest
    formConfig?: string // 动态表单配置，JSON字符串
}>()

const emit = defineEmits<{
    'update:formData': [value: UpdateSiteConfigByKeyRequest]
}>()

const formRef = ref<FormInstance>()
const formData = useVModel(props, 'formData', emit)

// 解析表单配置
const formFields = computed<FormFieldConfig[]>(() => {
    if (!props.formConfig) {
        return []
    }
    try {
        const config = JSON.parse(props.formConfig) as DynamicFormConfig
        return Array.isArray(config) ? config : []
    } catch {
        return []
    }
})

// 将 FormFieldType 映射到 formItem 的 type
const getInputType = (fieldType: string): string => {
    const typeMap: Record<string, string> = {
        [FormFieldType.TEXT]: 'string',
        [FormFieldType.NUMBER]: 'number',
        [FormFieldType.IMAGE]: 'image',
        [FormFieldType.ARRAY_IMAGE]: 'images'
    }
    return typeMap[fieldType] || 'string'
}

// 获取字段值
const getFieldValue = (field: string) => {
    if (!formData.value.value || typeof formData.value.value !== 'object') {
        return undefined
    }
    return (formData.value.value as Record<string, any>)[field]
}

// 更新字段值
const updateFieldValue = (field: string, value: any) => {
    if (!formData.value.value || typeof formData.value.value !== 'object') {
        formData.value.value = {}
    }
    const newValue = {
        ...(formData.value.value as Record<string, any>),
        [field]: value
    }
    formData.value.value = newValue
}

// 初始化表单数据，确保所有字段都有默认值
watch(
    formFields,
    () => {
        if (formFields.value.length === 0) {
            return
        }
        const currentValue = (formData.value.value as Record<string, any>) || {}
        const newValue: Record<string, any> = { ...currentValue }
        let hasChanges = false

        formFields.value.forEach((field) => {
            // 如果字段值为 undefined，设置默认值
            if (newValue[field.field] === undefined && field.default !== undefined) {
                newValue[field.field] = field.default
                hasChanges = true
            }
        })

        if (hasChanges) {
            formData.value.value = newValue
        }
    },
    { immediate: true }
)

// 动态生成表单验证规则
const formRules = computed<FormRules>(() => {
    const rules: FormRules = {}
    formFields.value.forEach((field) => {
        if (field.required) {
            rules[`value.${field.field}`] = [
                {
                    required: true,
                    message: `请输入${field.label}`,
                    trigger: 'blur'
                }
            ]
        }
    })
    return rules
})

defineExpose({
    validate: async () => {
        return await formRef.value?.validate()
    }
})
</script>

<style scoped lang="scss">
.el-form {
    padding: 20px;
}
</style>
