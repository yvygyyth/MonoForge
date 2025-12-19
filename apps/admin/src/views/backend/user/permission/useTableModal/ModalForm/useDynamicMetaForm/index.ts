import ApiMeta, { apiMetaRules } from './ApiMeta'
import MeauMeta, { menuMetaRules } from './MeauMeta'
import { PermissionType } from '@zjasjs/types'
import { computed } from 'vue'
import type { FormRules } from 'element-plus'
import type { Component, ComputedRef } from 'vue'

export const useDynamicMetaForm = (type: ComputedRef<PermissionType>) => {
    const ruleConfig: Partial<Record<PermissionType, FormRules>> = {
        [PermissionType.API]: apiMetaRules,
        [PermissionType.MENU]: menuMetaRules
    }
    const formConfig: Partial<Record<PermissionType, Component>> = {
        [PermissionType.API]: ApiMeta,
        [PermissionType.MENU]: MeauMeta
    }
    const dynamicRules = computed(() => {
        return ruleConfig[type.value] || {}
    })

    const DynamicMetaForm = computed(() => {
        return formConfig[type.value] || null
    })

    return {
        dynamicRules,
        DynamicMetaForm
    }
}
