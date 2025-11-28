export default {
    path: '/homePage',
    name: 'homePage',
    component: () => import('/@/views/backend/homePage/index.vue'),
    meta: {
        title: '首页',
        icon: 'HomeFilled'
    }
}