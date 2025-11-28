import type { PollingSuccessCallback, PollingErrorCallback } from './type';

export class IntervalPolling<T = any> {
    private timer?: NodeJS.Timeout;
    private readonly onSuccess?: PollingSuccessCallback<T>;
    private readonly onError: PollingErrorCallback | undefined;
    private readonly asyncFn: () => Promise<T> | T;
    private readonly interval: number;
    private readonly delay: number;

    /**
     * @param options 配置对象
     *   - asyncFn: 异步函数，返回轮询数据
     *   - interval: 轮询间隔（毫秒）
     *   - delay: 启动后延迟多少毫秒开始轮询（可选，默认0）
     *   - onSuccess: 成功回调
     *   - onError: 失败回调
     */
    constructor(options: {
        asyncFn: () => Promise<T> | T,
        interval: number,
        delay?: number,
        onSuccess?: PollingSuccessCallback<T>,
        onError?: PollingErrorCallback
    }) {
        this.asyncFn = options.asyncFn;
        this.interval = options.interval;
        this.delay = options.delay ?? 0;
        this.onSuccess = options.onSuccess;
        this.onError = options.onError;
    }

    /** 启动轮询 */
    start() {
        if (this.delay > 0) {
            // 如果指定了延迟，先延迟后再启动定时轮询
            setTimeout(() => {
                this.timer = setInterval(
                    () => this.executePolling(),
                    this.interval
                );
                // 第一次也立即执行
                this.executePolling();
            }, this.delay);
        } else {
            // 没有延迟，直接启动
            this.timer = setInterval(
                () => this.executePolling(),
                this.interval
            );
            return this.executePolling();
        }
    }

    /** 停止轮询 */
    stop() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = undefined;
        }
    }

    private async executePolling() {
        try {
            const data = await this.asyncFn();
            this.onSuccess && this.onSuccess(data);
        } catch (error) {
            const err = error instanceof Error ? error : new Error(String(error));
            this.onError && this.onError(err);
        }
    }
}