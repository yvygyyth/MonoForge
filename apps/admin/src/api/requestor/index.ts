import { createRequestor, idempotent, cache } from '@net-vert/core'

// 幂等请求器
const idempotentRequestor = createRequestor({
    extensions: [idempotent()]
})

const cacheMiddle = cache({
    key: (ctx) => ctx.config.url
})

// 缓存请求器，页面刷新后，缓存失效
const cacheRequestor = createRequestor({
    extensions: [idempotent(), cacheMiddle]
})

/**
 * 清除指定 URL 的缓存
 * @param url 要清除缓存的 URL
 */
export const clearCache = (url: string) => {
    try {
        cacheMiddle.storage.removeItem(url)
    } catch (error) {
        // 静默失败，不影响主流程
        console.debug(`清除缓存失败: ${url}`, error)
    }
}

export { idempotentRequestor, cacheRequestor }
