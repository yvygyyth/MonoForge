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
 * 表单字段输入框的附加属性配置
 * 用于传递给底层输入组件的属性
 */
export interface FormFieldInputAttr {
    /** 输入框 ID */
    id?: string
    /** 输入框名称 */
    name?: string
    /** 最大长度 */
    maxlength?: string | number
    /** 最小长度 */
    minlength?: string | number
    /** 是否显示字数统计 */
    showWordLimit?: boolean
    /** 是否可清空 */
    clearable?: boolean
    /** 是否显示密码切换按钮 */
    showPassword?: boolean
    /** 是否禁用 */
    disabled?: boolean
    /** 输入框尺寸 */
    size?: 'large' | 'default' | 'small'
    /** 前缀图标 */
    prefixIcon?: string
    /** 后缀图标 */
    suffixIcon?: string
    /** 文本域行数 */
    rows?: number
    /** 是否显示边框 */
    border?: boolean
    /** 文本域是否自适应高度 */
    autosize?: boolean | { minRows?: number; maxRows?: number }
    /** 自动完成 */
    autocomplete?: string
    /** 是否只读 */
    readonly?: boolean
    /** 最大值（用于数字输入） */
    max?: string | number
    /** 最小值（用于数字输入） */
    min?: string | number
    /** 步长（用于数字输入） */
    step?: string | number
    /** 控制是否能被用户缩放（用于文本域） */
    resize?: 'none' | 'both' | 'horizontal' | 'vertical'
    /** 是否自动聚焦 */
    autofocus?: boolean
    /** 表单 ID */
    form?: string
    /** 标签文本 */
    label?: string
    /** Tab 键顺序 */
    tabindex?: string | number
    /** 输入时是否触发表单的校验 */
    validateEvent?: boolean
    /** 输入框的样式 */
    inputStyle?: Record<string, any>
    /** 开关打开时的值 */
    activeValue?: string | number | boolean
    /** 开关关闭时的值 */
    inactiveValue?: string | number | boolean
    /** 当输入框为空时，清空按钮的值为空数组 */
    emptyValues?: any[]
    /** 当输入框被清空时，返回的值 */
    valueOnClear?: string | number | boolean | (() => any)
    /** 日期时间选择器：是否可编辑 */
    editable?: boolean
    /** 日期时间选择器：开始占位符 */
    startPlaceholder?: string
    /** 日期时间选择器：结束占位符 */
    endPlaceholder?: string
    /** 日期时间选择器：是否使用箭头进行时间选择 */
    timeArrowControl?: boolean
    /** 日期时间选择器：显示在输入框中的格式 */
    format?: string
    /** 日期时间选择器：下拉框的类名 */
    popperClass?: string
    /** 日期时间选择器：选择范围时的分隔符 */
    rangeSeparator?: string
    /** 日期时间选择器：可选，选择器打开时默认显示的时间 */
    defaultValue?: Date | string | number
    /** 日期时间选择器：选中日期后的默认值 */
    defaultTime?: Date | Date[] | string | string[]
    /** 日期时间选择器：可选，绑定值的格式。 不指定则绑定值为 Date 对象 */
    valueFormat?: string
    /** 日期时间选择器：在范围选择器里取消两个日期面板之间的联动 */
    unlinkPanels?: boolean
    /** 日期时间选择器：自定义清空图标的类名 */
    clearIcon?: string
    /** 日期时间选择器：设置快捷选项 */
    shortcuts?: Array<{ text: string; value: Date | (() => Date) }>
    /** 日期时间选择器：设置禁用状态，参数为当前日期，要求返回 Boolean */
    disabledDate?: (date: Date) => boolean
    /** 日期时间选择器：设置日期的 className */
    cellClassName?: (date: Date) => string
    /** 日期时间选择器：是否将弹出框插入至 body 元素 */
    teleported?: boolean
    /** 选择器：是否多选 */
    multiple?: boolean
    /** 选择器：是否可搜索 */
    filterable?: boolean
    /** 选择器：是否允许用户创建新条目 */
    allowCreate?: boolean
    /** 选择器：自定义过滤方法 */
    filterMethod?: (query: string) => void
    /** 选择器：是否从远程搜索数据 */
    remote?: boolean
    /** 选择器：远程搜索方法 */
    remoteMethod?: (query: string) => void
    /** 选择器：选项标签格式化函数 */
    labelFormatter?: (option: any, optionKey: string) => string
    /** 选择器：搜索条件无匹配时显示的文字 */
    noMatchText?: string
    /** 选择器：选项为空时显示的文字 */
    noDataText?: string
    /** 选择器：多选时是否将选中值按文字的形式展示 */
    collapseTags?: boolean
    /** 选择器：多选时是否折叠选中项 */
    collapseTagsTooltip?: boolean
    /** 选择器：多选时选中值展示的间隔符 */
    separator?: string
    /** 选择器：是否在输入框聚焦时自动弹出选项菜单 */
    automaticDropdown?: boolean
    /** 选择器：下拉框的宽度是否与输入框相同 */
    fitInputWidth?: boolean
    /** 选择器：标签类型 */
    tagType?: 'success' | 'info' | 'warning' | 'danger'
    /** 选择器：远程搜索时的额外参数 */
    params?: Record<string, any>
    /** 选择器：远程搜索时的主键字段名 */
    pk?: string
    /** 选择器：远程搜索时的字段名 */
    field?: string
    /** 选择器：远程搜索时的 URL */
    remoteUrl?: string
    /** 选择器：提示参数 */
    tooltipParams?: Record<string, any>
    /** 选择器：按下 ESC 时是否失焦 */
    escBlur?: boolean
    /** 图标选择器：是否显示图标名称 */
    showIconName?: boolean
    /** 图标选择器：提示框出现位置 */
    placement?: string
    /** 图标选择器：提示框标题 */
    title?: string
    /** 颜色选择器：是否支持透明度选择 */
    showAlpha?: boolean
    /** 颜色选择器：写入 v-model 的颜色的格式 */
    colorFormat?: 'hsl' | 'hsv' | 'hex' | 'rgb'
    /** 颜色选择器：预定义颜色 */
    predefine?: string[]
    /** 图片/文件上传：上传的地址 */
    action?: string
    /** 图片/文件上传：设置上传的请求头部 */
    headers?: Record<string, string>
    /** 图片/文件上传：设置上传请求方法 */
    method?: 'post' | 'put' | 'patch'
    /** 图片/文件上传：上传时附带的额外参数 */
    data?: Record<string, any>
    /** 图片/文件上传：支持发送 cookie 凭证信息 */
    withCredentials?: boolean
    /** 图片/文件上传：是否显示已上传文件列表 */
    showFileList?: boolean
    /** 图片/文件上传：是否启用拖拽上传 */
    drag?: boolean
    /** 图片/文件上传：接受上传的文件类型 */
    accept?: string
    /** 图片/文件上传：文件列表的类型 */
    listType?: 'text' | 'picture' | 'picture-card'
    /** 图片/文件上传：是否在选取文件后立即进行上传 */
    autoUpload?: boolean
    /** 图片/文件上传：最大允许上传个数 */
    limit?: number
    /** 图片/文件上传：是否隐藏选择文件按钮 */
    hideSelectFile?: boolean
    /** 图片/文件上传：是否返回完整 URL */
    returnFullUrl?: boolean
    /** 图片/文件上传：是否强制使用本地存储 */
    forceLocal?: boolean
    /** 图片/文件上传：超过限制时是否隐藏添加按钮 */
    hideImagePlusOnOverLimit?: boolean
    /** 编辑器：编辑器高度 */
    height?: string
    /** 编辑器：编辑器模式 */
    mode?: string
    /** 编辑器：编辑器样式 */
    editorStyle?: Record<string, any>
    /** 编辑器：编辑器配置 */
    editorConfig?: Record<string, any>
    /** 编辑器：编辑器类型 */
    editorType?: string
    /** 编辑器：是否预览 */
    preview?: boolean
    /** 编辑器：语言 */
    language?: string
    /** 编辑器：主题 */
    theme?: 'light' | 'dark'
    /** 编辑器：排除的工具栏 */
    toolbarsExclude?: string[]
    /** 编辑器：文件是否强制本地存储 */
    fileForceLocal?: boolean
    /** 数组组件：键标题 */
    keyTitle?: string
    /** 数组组件：值标题 */
    valueTitle?: string
    /** 返回数据类型 */
    dataType?: string
    /** 是否渲染为按钮（radio 和 checkbox） */
    button?: boolean
    /** 其他扩展属性 */
    [key: string]: any
}

/**
 * 表单字段输入框的数据配置
 * 用于传递选项数据等
 */
export interface FormFieldInputData {
    /** 内容，比如 radio 的选项列表数据 */
    content?: any
    /** 需要生成子级元素时，子级元素属性（比如 radio） */
    childrenAttr?: Record<string, any>
    /** 城市选择器等级，1=省，2=市，3=区 */
    level?: number
    /** 其他扩展数据 */
    [key: string]: any
}

/**
 * 表单字段的表单项属性配置
 * 用于传递给 el-form-item 的属性
 */
export interface FormFieldAttr {
    /** 通用属性名称的键入提示 */
    id?: string
    /** CSS 类名 */
    class?: string
    /** 内联样式 */
    style?: Record<string, any> | string
    /** 块级输入帮助信息 */
    blockHelp?: string
    /** 输入提示信息（使用 el-tooltip 渲染） */
    tip?:
        | string
        | {
              /** 提示内容 */
              content?: string
              /** 出现位置 */
              placement?:
                  | 'top'
                  | 'top-start'
                  | 'top-end'
                  | 'bottom'
                  | 'bottom-start'
                  | 'bottom-end'
                  | 'left'
                  | 'left-start'
                  | 'left-end'
                  | 'right'
                  | 'right-start'
                  | 'right-end'
              /** 触发方式 */
              trigger?: 'hover' | 'focus' | 'click' | 'contextmenu'
              /** 是否禁用 */
              disabled?: boolean
              /** 延迟出现，单位毫秒 */
              showAfter?: number
              /** 延迟消失，单位毫秒 */
              hideAfter?: number
              /** 是否在输入框聚焦时自动弹出选项菜单 */
              popperClass?: string
              /** 其他提示框属性 */
              [key: string]: any
          }
    /** 其他扩展属性 */
    [key: string]: any
}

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
    /** 字段描述/提示信息（等同于 tip） */
    description?: string
    /** 默认值 */
    default?: D
    /** 输入框的附加属性 */
    inputAttr?: FormFieldInputAttr
    /** 输入框的数据配置（选项数据等） */
    inputData?: FormFieldInputData
    /** 表单项的附加属性（el-form-item 的属性） */
    attr?: FormFieldAttr
    /** 块级输入帮助信息（等同于 attr.blockHelp） */
    blockHelp?: string
    /** 输入提示信息（等同于 attr.tip 和 description） */
    tip?: string | FormFieldAttr['tip']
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
