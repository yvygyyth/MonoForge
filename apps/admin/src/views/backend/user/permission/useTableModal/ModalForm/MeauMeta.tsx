import { defineComponent, computed } from 'vue'
import { MENU_TYPE_MAP } from '@/api/permission/maps'
import { mapToLabelValueArray } from '@/utils/mapTrans'
import { MenuType, type PermissionMetaMeau } from '@zjasjs/types'
import type { FormRules } from 'element-plus'

interface Props {
    modelValue?: PermissionMetaMeau
}

export default defineComponent({
    name: 'MeauMeta',
    props: {
        modelValue: {
            type: Object as () => PermissionMetaMeau | undefined,
            default: undefined
        }
    },
    emits: ['update:modelValue'],
    setup(props: Props, { emit }) {
        const defaultMeta: PermissionMetaMeau = {
            icon: '',
            component: '',
            path: '',
            keepAlive: false,
            menuType: MenuType.TAB
        }

        const formData = computed<PermissionMetaMeau>({
            get: () => props.modelValue || defaultMeta,
            set: (value) => emit('update:modelValue', value)
        })

        const menuTypeOptions = mapToLabelValueArray(MENU_TYPE_MAP)

        return () => (
            <div>
                <el-form-item label="图标" prop="meta.icon">
                    <el-input
                        v-model={formData.value.icon}
                        placeholder="请输入图标名称，如：el-icon-user"
                        clearable
                        onUpdate:modelValue={(val: string) => {
                            formData.value = { ...formData.value, icon: val || '' }
                        }}
                    />
                </el-form-item>
                <el-form-item label="组件路径" prop="meta.component">
                    <el-input
                        v-model={formData.value.component}
                        placeholder="请输入组件路径，如：views/user/index"
                        clearable
                        onUpdate:modelValue={(val: string) => {
                            formData.value = { ...formData.value, component: val || '' }
                        }}
                    />
                </el-form-item>
                <el-form-item label="路由路径" prop="meta.path">
                    <el-input
                        v-model={formData.value.path}
                        placeholder="请输入路由路径，如：/user/list"
                        clearable
                        onUpdate:modelValue={(val: string) => {
                            formData.value = { ...formData.value, path: val || '' }
                        }}
                    />
                </el-form-item>
                <el-form-item label="菜单类型" prop="meta.menuType">
                    <el-select
                        v-model={formData.value.menuType}
                        placeholder="请选择菜单类型"
                        clearable
                        style="width: 100%"
                        onUpdate:modelValue={(val: MenuType) => {
                            formData.value = { ...formData.value, menuType: val || MenuType.TAB }
                        }}
                    >
                        {menuTypeOptions.map((item) => (
                            <el-option key={item.value} label={item.label} value={item.value} />
                        ))}
                    </el-select>
                </el-form-item>
                <el-form-item label="缓存页面" prop="meta.keepAlive">
                    <el-switch
                        v-model={formData.value.keepAlive}
                        onUpdate:modelValue={(val: boolean) => {
                            formData.value = { ...formData.value, keepAlive: val }
                        }}
                    />
                </el-form-item>
            </div>
        )
    }
})

export const menuMetaRules: FormRules = {
    'meta.icon': [{ required: false, message: '请输入图标名称', trigger: 'blur' }],
    'meta.component': [{ required: true, message: '请输入组件路径', trigger: 'blur' }],
    'meta.path': [{ required: true, message: '请输入路由路径', trigger: 'blur' }],
    'meta.menuType': [{ required: true, message: '请选择菜单类型', trigger: 'change' }],
    'meta.keepAlive': [{ required: false }]
}
