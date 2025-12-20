import { customRef, reactive, type Ref, type Reactive } from 'vue'
import useLoading from './useLoading'

const UNINIT = Symbol('uninitialized')

export type AsyncRequestRef<T> = Reactive<{
    value: Ref<T>
    loading: Ref<boolean>
    refresh: () => void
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

export const useAsyncRequestRef = <T>(fun: () => Promise<T>, defaultValue: T) => {
    const { loading, setLoading } = useLoading(true)

    let result: T | typeof UNINIT = UNINIT
    let triggerFunc: () => void = () => {}

    // 统一的请求逻辑
    const runRequest = async () => {
        setLoading(true)
        try {
            result = await fun()
            triggerFunc() // 成功后更新依赖
        } catch (e: unknown) {
            result = defaultValue
            triggerFunc() // 出错时依然触发依赖更新
        } finally {
            setLoading(false)
        }
    }

    const baseRef = customRef<T>((track, trigger) => {
        triggerFunc = () => trigger()
        return {
            get() {
                track()
                if (result === UNINIT) {
                    result = defaultValue
                    runRequest()
                }
                return toReactive(result)
            },
            set(newValue: T) {
                result = newValue
                trigger()
            }
        }
    })

    const refresh = async () => {
        await runRequest()
    }

    const clear = () => {
        result = UNINIT // 置空，不立即请求，等待下次响应式触发时再请求
    }

    return reactive({
        value: baseRef,
        loading,
        refresh,
        clear
    })
}
