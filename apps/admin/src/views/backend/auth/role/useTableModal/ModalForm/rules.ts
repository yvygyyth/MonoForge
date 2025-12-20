import type { FormRules } from 'element-plus'

export const rules: FormRules = {
    name: [
        { required: true, message: '请输入角色名称', trigger: 'blur' },
        { min: 1, max: 50, message: '角色名称长度必须在1-50字符之间', trigger: 'blur' }
    ],
    description: [
        { max: 200, message: '描述长度不能超过200字符', trigger: 'blur' }
    ]
}

