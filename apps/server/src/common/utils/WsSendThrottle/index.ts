// WsSendThrottle.ts
export interface SubscriptionTypeMapping<T = string> {
    subscribe: T;
    unsubscribe: T;
}

/**
 * handler 统一返回 boolean | Promise<boolean>
 * true 表示本批处理成功，false 表示失败
 */
export type BatchHandler = (symbols: string[]) => boolean | Promise<boolean>;

export interface RunResult {
    success: boolean;           // 是否全部成功
    handledSymbols: string[];   // 实际处理了哪些 symbol
}

export class WsSendThrottle<T extends string | number | symbol = any> {
    /** 等待订阅/取消订阅的 symbol 集合 */
    private pendingSymbols: Record<T, Set<string>>;

    /** 当前真正已订阅的 symbol 集 */
    private currentSymbols = new Set<string>();

    /** 最终需要达到的订阅的 symbol 集 */
    private finalSymbols = new Set<string>();

    /** 每批最大处理数量 */
    private throttle: number;

    /** 初始 delay，用于指数退避计算 */
    private baseDelay: number;

    /** 订阅类型映射 */
    private mapping: SubscriptionTypeMapping<T>;

    /** 定时器集合，用于清理 */
    private timers: Set<NodeJS.Timeout> = new Set();

    /** 指数退避最大次数 */
    private maxBackoff = 5;

    /** 成功减少退避指数的步长 */
    private successBackoffReduce = 2;

    constructor(mapping: SubscriptionTypeMapping<T>, throttle = 50, delay = 1500) {
        this.mapping = mapping;
        this.throttle = throttle;
        this.baseDelay = delay;

        // 初始化待处理集合
        this.pendingSymbols = {
            [mapping.subscribe]: new Set<string>(),
            [mapping.unsubscribe]: new Set<string>(),
        } as Record<T, Set<string>>;
    }

    /** 添加 symbol 到待处理队列 */
    addSymbols(symbols: string[], type: T) {
        const target = this.pendingSymbols[type];
        const isSubscribe = type === this.mapping.subscribe;
        symbols.forEach(s => {
            // 订阅操作时，跳过已经订阅的 symbol
            if (isSubscribe && this.currentSymbols.has(s)) return;

            // 取消订阅时，如果 symbol 不在 currentSymbols，也可以直接忽略
            if (!isSubscribe && !this.currentSymbols.has(s)) return;

            target.add(s);

            if (isSubscribe) this.finalSymbols.add(s);
            else this.finalSymbols.delete(s);
        });
    }

    /** 应用符号变更到当前已订阅状态 */
    private applySymbolChange(symbols: string[], type: T) {
        const isSubscribe = type === this.mapping.subscribe;
        symbols.forEach(s => {
            if (isSubscribe) this.currentSymbols.add(s);
            else this.currentSymbols.delete(s);
        });
    }

    /** 获取当前已订阅的 symbol 列表 */
    getCurrentSymbols(): string[] {
        return Array.from(this.currentSymbols);
    }

    /** 获取最终需要达到的订阅的 symbol 列表 */
    getFinalSymbols(): string[] {
        return Array.from(this.finalSymbols);
    }

    /** 获取最终需要达到订阅的 symbol 集合 */
    getFinalSymbolsSet(): Set<string> {
        return this.finalSymbols;
    }

    /** 清空当前订阅状态，并清理所有定时器 */
    clearCurrentSymbols() {
        this.currentSymbols.clear();
        this.timers.forEach(t => clearTimeout(t));
        this.timers.clear();
    }

    /** 等待指定毫秒，支持定时器管理 */
    private wait(ms: number) {
        return new Promise<void>(resolve => {
            const timer = setTimeout(() => {
                this.timers.delete(timer);
                resolve();
            }, ms);
            this.timers.add(timer);
        });
    }

    /**
     * 批量执行 handler
     * - 节流处理每批数量
     * - 自动更新当前订阅状态
     * - 支持失败指数退避
     */
    async run(type: T, handler: BatchHandler): Promise<RunResult> {
        const target = this.pendingSymbols[type];
        if (target.size === 0) return { success: true, handledSymbols: [] };

        const handled: string[] = [];
        let allSuccess = true;
        let failCount = 0;
        let successCount = 0;

        while (target.size > 0) {
            const batch = Array.from(target).slice(0, this.throttle);
            batch.forEach(s => target.delete(s));

            const result = await handler(batch);
            const success = result !== false;

            if (success) {
                this.applySymbolChange(batch, type);
                handled.push(...batch);

                successCount++;
                failCount = Math.max(0, failCount - this.successBackoffReduce);
            } else {
                allSuccess = false;
                failCount++;
                failCount = Math.min(failCount, this.maxBackoff);
            }

            if (target.size > 0) {
                const delayTime = this.baseDelay * Math.pow(2, failCount);
                await this.wait(delayTime);
            }
        }

        return { success: allSuccess, handledSymbols: handled };
    }

    /** 手动标记 symbol 订阅/取消成功 */
    markSuccess(symbols: string[], type: T) {
        const isSubscribe = type === this.mapping.subscribe;

        symbols.forEach(s => {
            // 从 pending 移除
            this.pendingSymbols[type].delete(s);
            // 更新 currentSymbols
            if (isSubscribe) this.currentSymbols.add(s);
            else this.currentSymbols.delete(s);
        });
    }

    /**
     * 语义化包装：添加 symbol 后立即执行
     */
    queue(symbols: string[], type: T) {
        this.addSymbols(symbols, type);

        return {
            execute: async (handler: BatchHandler) => this.run(type, handler)
        };
    }
}
