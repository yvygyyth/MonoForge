import { defineComponent, computed } from 'vue'
import { METHOD_MAP } from '@/api/permission/maps'
import { mapToLabelValueArray } from '@/utils/mapTrans'
import { Method, type PermissionMetaApi } from '@zjasjs/types'
import type { FormRules } from 'element-plus'

interface Props {
    modelValue?: PermissionMetaApi
}

export default defineComponent({
    name: 'ApiMeta',
    props: {
        modelValue: {
            type: Object as () => PermissionMetaApi | undefined,
            default: undefined
        }
    },
    emits: ['update:modelValue'],
    setup(props: Props, { emit }) {
        const formData = computed({
            get: () => props.modelValue || { method: '', route: '' },
            set: (value) => emit('update:modelValue', value)
        })

        const methodOptions = mapToLabelValueArray(METHOD_MAP)

        return () => (
            <div>
                <el-form-item label="请求方法" prop="meta.method">
                    <el-select
                        disabled
                        v-model={formData.value.method}
                        placeholder="请选择请求方法"
                        clearable
                        style="width: 100%"
                        onUpdate:modelValue={(val: Method | string) => {
                            formData.value = { ...formData.value, method: (val as Method) || '' }
                        }}
                    >
                        {methodOptions.map((item) => (
                            <el-option key={item.value} label={item.label} value={item.value} />
                        ))}
                    </el-select>
                </el-form-item>
                <el-form-item label="路由地址" prop="meta.route">
                    <el-input
                        disabled
                        v-model={formData.value.route}
                        placeholder="请输入路由地址，如：/api/user/list"
                        clearable
                        onUpdate:modelValue={(val: string) => {
                            formData.value = { ...formData.value, route: val || '' }
                        }}
                    />
                </el-form-item>
            </div>
        )
    }
})

export const apiMetaRules: FormRules = {
    'meta.method': [{ required: true, message: '请选择请求方法', trigger: 'change' }],
    'meta.route': [{ required: true, message: '请输入路由地址', trigger: 'blur' }]
}
