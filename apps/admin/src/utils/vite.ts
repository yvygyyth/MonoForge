import type { Plugin } from 'vite'

/**
 * Vite 相关初始化
 */
export function init() {
    // 热更新始终开启，无需初始化逻辑
}

/**
 * 是否在开发环境
 */
export function isDev(mode: string): boolean {
    return mode === 'development'
}

/**
 * 是否在生产环境
 */
export function isProd(mode: string | undefined): boolean {
    return mode === 'production'
}

/**
 * 自定义热更新/热替换处理的 Vite 插件
 * 热更新始终开启，不进行任何抑制
 */
export const customHotUpdate = (): Plugin => {
    return {
        name: 'vite-plugin-custom-hot-update',
        apply: 'serve',
        configureServer() {
            // 热更新始终开启，无需配置
        },
        handleHotUpdate() {
            // 始终允许热更新
        }
    }
}
