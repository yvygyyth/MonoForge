<template>
    <component :is="config.layout.layoutMode"></component>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useConfig } from '/@/stores/config'
import { useNavTabs } from '/@/stores/navTabs'
import { useSiteConfig } from '@/stores/siteConfig'
import { useAdminInfo } from '/@/stores/adminInfo'
import { useUserPermission } from '@/stores/userPermission'
import { useRoute } from 'vue-router'
import Default from '/@/layouts/backend/container/default.vue'
import Classic from '/@/layouts/backend/container/classic.vue'
import Streamline from '/@/layouts/backend/container/streamline.vue'
import Double from '/@/layouts/backend/container/double.vue'
import { onMounted, onBeforeMount } from 'vue'
import { Session } from '/@/utils/storage'
import { getMyPermissions } from '@/api/auth'
import { handleAdminRoute, getFirstRoute, routePush, convertPermissionsToRoutes } from '/@/utils/router'
import router from '/@/router/index'
import { appRoutes } from '@/router/routes'
import { useEventListener } from '@vueuse/core'
import { BEFORE_RESIZE_LAYOUT } from '/@/stores/constant/cacheKey'
import { setNavTabsWidth } from '/@/utils/layout'
import { listToTree } from '@/utils/tree'
import { ParsedPermissionResponse, PermissionMetaMeau, PermissionType } from '@zjasjs/types'
import { parsePermissionArray } from '@/utils/parsePermissionMeta'

defineOptions({
    components: { Default, Classic, Streamline, Double }
})

const navTabs = useNavTabs()
const config = useConfig()
const route = useRoute()
const siteConfig = useSiteConfig()
const adminInfo = useAdminInfo()
const userPermission = useUserPermission()

const state = reactive({
    autoMenuCollapseLock: false
})

onMounted(() => {
    if (!adminInfo.token) return router.push({ name: 'adminLogin' })

    init()
    setNavTabsWidth()
    useEventListener(window, 'resize', setNavTabsWidth)
})
onBeforeMount(() => {
    onAdaptiveLayout()
    useEventListener(window, 'resize', onAdaptiveLayout)
})

const init = async () => {
    /**
     * 后台初始化请求，获取站点配置，动态路由等信息
     */
    const { data: permissions } = await getMyPermissions()
    userPermission.permissionList = parsePermissionArray(permissions)

    const menuRoutes = userPermission.permissionList.filter(
        (item) => item.type === PermissionType.MENU
    ) as ParsedPermissionResponse<PermissionMetaMeau>[]

    // 将权限数据转换为路由数据（扁平数组）
    const convertedRoutes = convertPermissionsToRoutes(menuRoutes)
    // 将路由数据转换为树形结构
    const routeTree = listToTree(convertedRoutes)
    console.log(convertedRoutes, 'convertedRoutes')
    console.log(routeTree, 'routeTree')
    console.log(appRoutes, 'appRoutes')

    // console.log(res.data, 'res.data')
    // console.log(appRoutes, 'adminBaseRoutePath')
    handleAdminRoute(routeTree.length > 0 ? routeTree : appRoutes)
    // const res = await index()
    // siteConfig.dataFill(res.data.siteConfig)
    // siteConfig.setInitialize(true)
    // if (!isEmpty(res.data.adminInfo)) {
    //     adminInfo.dataFill(res.data.adminInfo)
    //     siteConfig.setUserInitialize(true)
    // }
    // 跳转到第一个菜单
    let firstRoute = getFirstRoute(navTabs.state.tabsViewRoutes)
    if (firstRoute) routePush(firstRoute.path)
}

const onAdaptiveLayout = () => {
    let defaultBeforeResizeLayout = {
        layoutMode: config.layout.layoutMode,
        menuCollapse: config.layout.menuCollapse
    }
    let beforeResizeLayout = Session.get(BEFORE_RESIZE_LAYOUT)
    if (!beforeResizeLayout) Session.set(BEFORE_RESIZE_LAYOUT, defaultBeforeResizeLayout)

    const clientWidth = document.body.clientWidth
    if (clientWidth < 1024) {
        /**
         * 锁定窗口改变自动调整 menuCollapse
         * 避免已是小窗且打开了菜单栏时，意外的自动关闭菜单栏
         */
        if (!state.autoMenuCollapseLock) {
            state.autoMenuCollapseLock = true
            config.setLayout('menuCollapse', true)
        }
        config.setLayout('shrink', true)
        config.setLayoutMode('Classic')
    } else {
        state.autoMenuCollapseLock = false
        let beforeResizeLayoutTemp = beforeResizeLayout || defaultBeforeResizeLayout

        config.setLayout('menuCollapse', beforeResizeLayoutTemp.menuCollapse)
        config.setLayout('shrink', false)
        config.setLayoutMode(beforeResizeLayoutTemp.layoutMode)
    }
}
</script>
