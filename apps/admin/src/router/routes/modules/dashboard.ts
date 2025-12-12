import type { RouteRecordRaw } from 'vue-router'
import { MenuType } from '@zjasjs/types'

const dashboard: RouteRecordRaw = {
    path: 'dashboard',
    name: 'dashboard',
    component: () => import('@/views/backend/dashboard/index.vue'),
    meta: {
        title: '仪表盘',
        icon: 'fa fa-dashboard',
        menu_type: MenuType.TAB
    }
}

export default dashboard
