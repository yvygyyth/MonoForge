import type { RouteRecordRaw } from 'vue-router'
import { MenuType } from '@zjasjs/types'

const user: RouteRecordRaw = {
    path: 'user',
    name: 'user-group',
    meta: {
        title: '权限管理',
        icon: 'fa fa-group',
        menu_type: MenuType.TAB
    },
    children: [
        {
            path: 'user',
            name: 'user',
            component: () => import('@/views/backend/user/user/index.vue'),
            meta: {
                title: '用户管理',
                icon: '',
                menu_type: MenuType.TAB
            }
        },
        {
            path: 'role',
            name: 'role',
            component: () => import('@/views/backend/user/role/index.vue'),
            meta: {
                title: '角色管理',
                icon: '',
                menu_type: MenuType.TAB
            }
        },
        {
            path: 'permission',
            name: 'permission',
            component: () => import('@/views/backend/user/permission/index.vue'),
            meta: {
                title: '权限管理',
                icon: '',
                menu_type: MenuType.TAB
            }
        }
    ]
}

export default user
