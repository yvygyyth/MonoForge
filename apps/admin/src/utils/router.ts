import { ElNotification } from 'element-plus'
import { compact, reverse } from 'lodash-es'
import type { RouteLocationRaw, RouteRecordRaw } from 'vue-router'
import { isNavigationFailure, NavigationFailureType } from 'vue-router'
import { i18n } from '/@/lang/index'
import router from '/@/router/index'
import adminBaseRoute from '/@/router/static/adminBase'
import { useConfig } from '/@/stores/config'
import { useNavTabs } from '/@/stores/navTabs'
import { closeShade } from '/@/utils/pageShade'
import { PermissionType } from '@zjasjs/types'
import { MenuType } from '@zjasjs/types'
import type { ParsedPermissionResponse, PermissionMetaMeau } from '@zjasjs/types'

/**
 * 导航失败有错误消息的路由push
 * @param to — 导航位置，同 router.push
 */
export const routePush = async (to: RouteLocationRaw) => {
    try {
        const failure = await router.push(to)
        if (isNavigationFailure(failure, NavigationFailureType.aborted)) {
            ElNotification({
                message: i18n.global.t('utils.Navigation failed, navigation guard intercepted!'),
                type: 'error'
            })
        } else if (isNavigationFailure(failure, NavigationFailureType.duplicated)) {
            ElNotification({
                message: i18n.global.t('utils.Navigation failed, it is at the navigation target position!'),
                type: 'warning'
            })
        }
    } catch (error) {
        ElNotification({
            message: i18n.global.t('utils.Navigation failed, invalid route!'),
            type: 'error'
        })
        console.error(error)
    }
}

/**
 * 获取第一个菜单
 */
export const getFirstRoute = (routes: RouteRecordRaw[]): false | RouteRecordRaw => {
    const routerPaths: string[] = []
    const routers = router.getRoutes()
    routers.forEach((item) => {
        if (item.path) routerPaths.push(item.path)
    })
    let find: boolean | RouteRecordRaw = false
    for (const route of routes) {
        if (route.meta?.menu_type == MenuType.TAB && routerPaths.indexOf(route.path) !== -1) {
            return route
        } else if (route.children && route.children?.length) {
            find = getFirstRoute(route.children!)
            if (find) return find
        }
    }
    return find
}

/**
 * 打开侧边菜单
 * @param menu 菜单数据
 */
export const onClickMenu = (menu: RouteRecordRaw) => {
    switch (menu.meta?.menu_type) {
        case MenuType.IFRAME:
        case MenuType.TAB:
            routePush(menu.path)
            break
        case MenuType.LINK:
            window.open(menu.path, '_blank')
            break

        default:
            ElNotification({
                message: i18n.global.t('utils.Navigation failed, the menu type is unrecognized!'),
                type: 'error'
            })
            break
    }

    const config = useConfig()
    if (config.layout.shrink) {
        closeShade(() => {
            config.setLayout('menuCollapse', true)
        })
    }
}

/**
 * 处理后台的路由
 */
export const handleAdminRoute = (routes: RouteRecordRaw[]) => {
    // const viewsComponent = import.meta.glob('/src/views/backend/**/*.vue')
    addRouteAll(routes, adminBaseRoute.name as string)
    const menuAdminBaseRoute = (adminBaseRoute.path as string) + '/'

    // 更新stores中的路由菜单数据
    const navTabs = useNavTabs()
    navTabs.setTabsViewRoutes(handleMenuRule(routes, menuAdminBaseRoute))
    navTabs.fillAuthNode(handleAuthNode(routes, menuAdminBaseRoute))
}

/**
 * 获取菜单的paths
 */
export const getMenuPaths = (menus: RouteRecordRaw[]): string[] => {
    let menuPaths: string[] = []
    menus.forEach((item) => {
        menuPaths.push(item.path)
        if (item.children && item.children.length > 0) {
            menuPaths = menuPaths.concat(getMenuPaths(item.children))
        }
    })
    return menuPaths
}

/**
 * 获取菜单唯一标识
 * @param menu 菜单数据
 * @param prefix 前缀
 */
export const getMenuKey = (menu: RouteRecordRaw, prefix = '') => {
    if (prefix === '') {
        prefix = menu.path
    }
    return `${prefix}-${menu.name as string}-${menu.meta && menu.meta.id ? menu.meta.id : ''}`
}

/**
 * 会员中心和后台的菜单处理
 */
const handleMenuRule = (
    routes: RouteRecordRaw[],
    pathPrefix = '/',
    type = [PermissionType.MENU, PermissionType.MODULE]
) => {
    const menuRule: RouteRecordRaw[] = []
    for (const route of routes) {
        let children: RouteRecordRaw[] | undefined = undefined
        if (route.children && route.children.length > 0) {
            children = handleMenuRule(route.children, pathPrefix, type)
        }
        const newRoute: RouteRecordRaw = {
            ...route,
            path: pathPrefix + route.path
        }
        if (children && children.length > 0) {
            newRoute.children = children
        } else if (route.children) {
            newRoute.children = route.children
        }
        menuRule.push(newRoute)
    }
    return menuRule
}

/**
 * 处理权限节点
 * @param routes 路由数据
 * @param prefix 节点前缀
 * @returns 组装好的权限节点
 */
const handleAuthNode = (routes: RouteRecordRaw[], prefix = '/') => {
    const authNode: Map<string, string[]> = new Map([])
    assembleAuthNode(routes, authNode, prefix, prefix)
    return authNode
}
const assembleAuthNode = (routes: RouteRecordRaw[], authNode: Map<string, string[]>, prefix = '/', parent = '/') => {
    const authNodeTemp: string[] = []
    for (const route of routes) {
        // 如果路由有权限节点信息，添加到权限节点中
        if (route.meta?.permissionNode) {
            const nodes = Array.isArray(route.meta.permissionNode)
                ? route.meta.permissionNode
                : [route.meta.permissionNode]
            authNodeTemp.push(...nodes.map((node) => prefix + String(node)))
        }
        if (route.children && route.children.length > 0) {
            const routeName = route.name ? String(route.name) : ''
            const childPrefix = routeName ? `${prefix}${routeName}/` : prefix
            assembleAuthNode(route.children, authNode, childPrefix, childPrefix)
        }
    }
    if (authNodeTemp && authNodeTemp.length > 0) {
        authNode.set(parent, authNodeTemp)
    }
}

/**
 * 动态添加路由-带子路由
 * @param routes 路由配置数组
 * @param parentName 父路由名称
 * @param analyticRelation 根据 name 从已注册路由分析父级路由
 */
export const addRouteAll = (routes: RouteRecordRaw[], parentName: string, analyticRelation = false) => {
    for (const route of routes) {
        const menuType = route.meta?.menu_type
        // 只处理 TAB 和 IFRAME 类型的路由
        if (menuType === MenuType.TAB || menuType === MenuType.IFRAME) {
            addRouteItem(route, parentName, analyticRelation)
        }

        // 递归处理子路由
        if (route.children && route.children.length > 0) {
            addRouteAll(route.children, parentName, analyticRelation)
        }
    }
}

/**
 * 动态添加路由
 * @param route 路由配置
 * @param parentName 父路由名称
 * @param analyticRelation 根据 name 从已注册路由分析父级路由
 */
export const addRouteItem = (route: RouteRecordRaw, parentName: string, analyticRelation: boolean) => {
    const menuType = route.meta?.menu_type
    let routeToAdd: RouteRecordRaw

    // 处理 IFRAME 类型的路由
    if (menuType === MenuType.IFRAME) {
        const iframeUrl = (route.meta?.url as string) || route.path
        routeToAdd = {
            name: route.name,
            path: adminBaseRoute.path + '/iframe/' + encodeURIComponent(String(iframeUrl)),
            component: () => import('/@/layouts/common/router-view/iframe.vue'),
            meta: route.meta
        } as RouteRecordRaw
    } else {
        routeToAdd = route
    }

    // 如果启用了关系分析，尝试找到父路由
    if (menuType === MenuType.TAB && analyticRelation && route.name) {
        const parentNames = getParentNames(String(route.name))
        if (parentNames.length) {
            for (const key in parentNames) {
                if (router.hasRoute(parentNames[key])) {
                    parentName = parentNames[key]
                    break
                }
            }
        }
    }

    // 添加路由
    if (parentName) {
        router.addRoute(parentName, routeToAdd)
    } else {
        router.addRoute(routeToAdd)
    }
}

/**
 * 根据name字符串，获取父级name组合的数组
 * @param name
 */
const getParentNames = (name: string) => {
    const names = compact(name.split('/'))
    const tempNames = []
    const parentNames = []
    for (const key in names) {
        tempNames.push(names[key])
        if (parseInt(key) != names.length - 1) {
            parentNames.push(tempNames.join('/'))
        }
    }
    return reverse(parentNames)
}

/**
 * 将权限数据转换为路由数据（仅类型转换，不处理父子关系）
 * 注意：在顶层添加 id 和 pid 字段供 listToTree 使用
 * @param permissions 权限数据数组
 * @returns 路由数据数组
 */
export const convertPermissionsToRoutes = (
    permissions: ParsedPermissionResponse<PermissionMetaMeau>[]
): RouteRecordRaw[] => {
    return permissions.map((permission) => {
        const meta = permission.meta
        return {
            path: meta.path || permission.code,
            name: permission.code,
            component: meta.component ? () => import(meta.component as string) : undefined,
            // 在顶层添加 id 和 pid 供 listToTree 使用
            id: permission.id,
            pid: permission.pid,
            meta: {
                title: permission.name,
                icon: meta.icon || '',
                menu_type: meta.menuType || MenuType.TAB,
                id: permission.id,
                keepAlive: meta.keepAlive || false,
                sort: permission.sort
            }
        } as RouteRecordRaw & { id: number; pid: number | null }
    })
}
