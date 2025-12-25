import { reactive } from 'vue'
import type { ComposerTranslation } from 'vue-i18n'
import type { FormItemRule } from 'element-plus'
import { buildValidatorData } from '/@/utils/validate'

// 登录表单校验规则
export const createRules = (t: ComposerTranslation): Partial<Record<string, FormItemRule[]>> =>
    reactive({
        username: [
            buildValidatorData({ name: 'required', message: t('login.Please enter an account') }),
            buildValidatorData({ name: 'account' })
        ],
        password: [
            buildValidatorData({ name: 'required', message: t('login.Please input a password') }),
            buildValidatorData({ name: 'password' })
        ]
    })














