import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import type { ConfigEnv, UserConfig } from 'vite'
import { loadEnv } from 'vite'
import vueJsx from '@vitejs/plugin-vue-jsx'
import { svgBuilder } from '/@/components/icon/svg/index'
import { customHotUpdate, isProd } from '/@/utils/vite'
import { codeInspectorPlugin } from 'code-inspector-plugin'

const pathResolve = (dir: string): any => {
    return resolve(__dirname, '.', dir)
}

// https://vitejs.cn/config/
const viteConfig = ({ mode }: ConfigEnv): UserConfig => {
    const { VITE_PORT, VITE_OPEN, VITE_BASE_PATH, VITE_OUT_DIR } = loadEnv(mode, process.cwd())

    const alias: Record<string, string> = {
        '@': pathResolve('./src/'),
        '/@': pathResolve('./src/'),
        assets: pathResolve('./src/assets'),
        'vue-i18n': isProd(mode) ? 'vue-i18n/dist/vue-i18n.cjs.prod.js' : 'vue-i18n/dist/vue-i18n.cjs.js',
        'v-code-diff': resolve(__dirname, 'node_modules/v-code-diff/dist/v3/index.es.js')
    }

    return {
        plugins: [
            vue(),
            vueJsx({
                transformOn: true
            }),
            svgBuilder('./src/assets/icons/'),
            customHotUpdate(),
            codeInspectorPlugin({
                bundler: 'vite'
            })
        ],

        root: process.cwd(),
        resolve: { alias },
        base: VITE_BASE_PATH,
        optimizeDeps: {
            include: ['v-code-diff'],
            exclude: []
        },
        server: {
            port: parseInt(VITE_PORT),
            open: VITE_OPEN != 'false',
            host: '0.0.0.0',
            cors: true, // 开启跨域
            proxy: {
                '/api': {
                    target: 'http://127.0.0.1:8081',
                    // target: 'http://152.32.222.206',
                    changeOrigin: true, // 是否跨域
                    rewrite: (path: string) => path.replace(/^\/api/, '') // 将 /api 前缀移除
                }
            }
        },
        build: {
            cssCodeSplit: false,
            sourcemap: false,
            outDir: VITE_OUT_DIR,
            emptyOutDir: true,
            chunkSizeWarningLimit: 1500,
            rollupOptions: {
                output: {
                    manualChunks: {
                        // 分包配置，配置完成自动按需加载
                        vue: ['vue', 'vue-router', 'pinia', 'vue-i18n', 'element-plus'],
                        echarts: ['echarts']
                    }
                }
            }
        }
    }
}

export default viteConfig
