import { FormFieldType } from './enums'

/**
 * 字段类型到默认值类型的映射
 */
export type FormFieldTypeToDefaultValue = {
    [FormFieldType.TEXT]: string
    [FormFieldType.NUMBER]: number
    [FormFieldType.IMAGE]: string
    [FormFieldType.ARRAY_IMAGE]: string[]
}

/**
 * 根据字段类型获取对应的默认值类型
 */
export type GetDefaultValueType<T extends FormFieldType> = FormFieldTypeToDefaultValue[T]

/**
 * 动态表单字段配置（泛型版本）
 * @template T 字段类型，用于推断默认值类型
 * @template D 默认值类型，如果不提供则根据 T 自动推断
 */
export interface FormFieldConfig<
    T extends FormFieldType = FormFieldType,
    D extends GetDefaultValueType<T> = GetDefaultValueType<T>
> {
    /** 字段名 */
    field: string
    /** 字段标签 */
    label: string
    /** 字段类型 */
    type: T
    /** 是否必填 */
    required?: boolean
    /** 占位符文本 */
    placeholder?: string
    /** 字段描述/提示信息 */
    description?: string
    /** 默认值 */
    default?: D
    /** 其他扩展配置 */
    [key: string]: any
}

/**
 * 类型安全的表单字段配置
 * 根据字段类型自动推断默认值类型
 */
export type TypedFormFieldConfig<T extends FormFieldType> = FormFieldConfig<T>

/**
 * 动态表单配置（表单字段配置数组）
 */
export type DynamicFormConfig = FormFieldConfig[]
