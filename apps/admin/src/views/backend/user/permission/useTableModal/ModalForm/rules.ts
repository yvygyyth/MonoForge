import type { FormRules } from 'element-plus'

export const rules: FormRules = {
    name: [{ required: true, message: '请输入权限名称', trigger: 'blur' }],
    type: [{ required: true, message: '请选择权限类型', trigger: 'change' }],
    access_level: [{ required: true, message: '请选择访问级别', trigger: 'change' }]
}

