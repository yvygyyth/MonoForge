import type { FormRules } from 'element-plus'

export const rules: FormRules = {
    value: [
        { required: true, message: '请输入配置值', trigger: 'blur' }
    ]
}

