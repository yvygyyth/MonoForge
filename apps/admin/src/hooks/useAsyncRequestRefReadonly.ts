import { computed, reactive, ref, type Ref, type Reactive } from 'vue'
import useLoading from './useLoading'

const UNINIT = Symbol('uninitialized')

export type AsyncRequestRefReadonly<T> = Reactive<{
    value: Readonly<Ref<T>>
    loading: Ref<boolean>
    refresh: () => Promise<void>
    clear: () => void
}>

/**
 * 将非空对象转换为响应式对象，非对象则直接返回
 * @param value 任意值
 * @returns 处理后的值
 */
const toReactive = <T>(value: T): T => {
    if (typeof value === 'object' && value !== null) {
        return reactive(value) as T
    }
    return value
}

/**
 * 只读版本的异步请求 Ref Hook
 * 使用计算属性实现，不允许直接修改 value
 * @param fun 异步请求函数
 * @param defaultValue 默认值
 * @returns 包含 value（只读）、loading 和 refresh 的响应式对象
 */
export const useAsyncRequestRefReadonly = <T>(fun: () => Promise<T>, defaultValue: T) => {
    const { loading, setLoading } = useLoading(true)

    const result = ref<T | typeof UNINIT>(UNINIT)

    // 统一的请求逻辑
    const runRequest = async () => {
        setLoading(true)
        try {
            const data = await fun()
            result.value = data
        } catch (e: unknown) {
            result.value = defaultValue
        } finally {
            setLoading(false)
        }
    }

    // 使用计算属性实现只读的 value
    const value = computed(() => {
        if (result.value === UNINIT) {
            // 首次访问时触发请求
            result.value = defaultValue
            runRequest()
            return toReactive(defaultValue)
        }
        return toReactive(result.value as T)
    })

    const refresh = async () => {
        result.value = UNINIT // 重置状态，下次访问时会重新请求
        await runRequest()
    }

    const clear = () => {
        result.value = UNINIT // 置空，不立即请求，等待下次响应式触发时再请求
    }

    return reactive({
        value,
        loading,
        refresh,
        clear
    }) as AsyncRequestRefReadonly<T>
}
