import type { FormRules } from 'element-plus'

export const rules: FormRules = {
    account: [{ required: true, message: '请输入账户名', trigger: 'blur' }],
    nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
    password: [
        { required: true, message: '请输入密码', trigger: 'blur' },
        { min: 6, max: 100, message: '密码长度必须在6-100字符之间', trigger: 'blur' }
    ],
    email: [
        {
            type: 'email',
            message: '请输入正确的邮箱地址',
            trigger: 'blur'
        }
    ]
}

