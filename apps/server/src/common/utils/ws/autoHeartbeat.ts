import type { HeartbeatOptions, HeartbeatSend } from './type';

/**
 * 通用心跳调度器（Node 环境）
 * @param options 心跳配置
 * @param send 执行函数，每次心跳调用
 */
export function createHeartbeat<T>(
    options: HeartbeatOptions<T>
) {
    let timer: NodeJS.Timeout | null = null;
    let running = false;

    /** 清理定时器 */
    const clear = () => {
        if (timer) {
            clearTimeout(timer);
            timer = null;
        }
    };

    /** 停止心跳 */
    const stop = () => {
        clear();
        running = false;
    };

    /** 启动心跳 */
    const start = () => {
        stop();
        running = true;

        const { delay = 0, interval = 5000 } = options;

        const run = async () => {
            if (!running) return;

            try {
                const payload =
                    typeof options.payload === 'function'
                        ? await (options.payload as () => T | Promise<T>)()
                        : options.payload;

                await options.send(payload);
            } catch (err) {
                console.warn('[Heartbeat] Error sending data:', err);
            }

            if (running) {
                timer = setTimeout(run, interval);
            }
        };

        // 首次延迟执行
        timer = setTimeout(run, delay);
    };

    return {
        start,
        stop,
        get isRunning() {
            return running;
        },
    };
}


