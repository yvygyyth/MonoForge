import { onMounted, onBeforeUnmount } from 'vue'
import * as pageBubble from '/@/utils/pageBubble'

/**
 * 登录页气泡动画组合式函数
 * 创建与卸载逻辑封装，避免页面离开后监听未移除
 */
export const usePageBubble = (delay = 1000) => {
    let timer: number | undefined

    onMounted(() => {
        timer = window.setTimeout(() => {
            pageBubble.init()
        }, delay)
    })

    onBeforeUnmount(() => {
        if (timer) clearTimeout(timer)
        pageBubble.removeListeners()
    })
}
