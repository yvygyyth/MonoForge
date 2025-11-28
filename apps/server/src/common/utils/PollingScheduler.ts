export type AddFunction = <T>(key: string, fn: () => Promise<T>) => Promise<T>;

type Task<T = any> = {
    key: string; // 唯一标识，比如 symbol
    fn: () => Promise<T>;
    resolve: (val: T) => void;
    reject: (err: any) => void;
    retryCount: number;
};

type ShouldRetryFn = (error: any) => boolean;

interface PollingSchedulerOptions {
    minDelay: number; // 最小间隔 ms
    shouldRetryOnError?: ShouldRetryFn;
    maxRetries?: number;
}

export class PollingScheduler {
    private tasks: Map<string, Task> = new Map();
    private running = false;
    private readonly minDelay: number;
    private readonly shouldRetryOnError: ShouldRetryFn;
    private readonly maxRetries: number;

    private globalBackoff = 0;
    private globalSuccessCount = 0;
    private lastExecutionTime = 0;

    private readonly backoffExponent = 2;
    private readonly maxBackoffExponent = 5;
    private readonly successThreshold = 2;

    constructor(options: PollingSchedulerOptions) {
        this.minDelay = options.minDelay;
        this.maxRetries = options.maxRetries ?? 5;
        this.shouldRetryOnError = options.shouldRetryOnError ?? (() => true);
    }

    public add<T>(key: string, fn: () => Promise<T>): Promise<T> {
        // 如果已经有相同 key 的任务，直接复用
        if (this.tasks.has(key)) {
            return new Promise<T>((resolve, reject) => {
                const existing = this.tasks.get(key)!;
                const oldResolve = existing.resolve;
                const oldReject = existing.reject;

                existing.resolve = (val: T) => {
                    resolve(val);
                    oldResolve(val);
                };
                existing.reject = (err: any) => {
                    reject(err);
                    oldReject(err);
                };
            });
        }

        return new Promise<T>((resolve, reject) => {
            this.tasks.set(key, { key, fn, resolve, reject, retryCount: 0 });
            this.run();
        });
    }

    private async run() {
        if (this.running) return;
        this.running = true;

        while (this.tasks.size > 0) {
            const task = this.tasks.values().next().value as Task;
            this.tasks.delete(task.key);

            const now = Date.now();
            const delay = this.minDelay * Math.pow(this.backoffExponent, this.globalBackoff);
            const timeSinceLast = now - this.lastExecutionTime;

            if (timeSinceLast < delay) {
                await this.delay(delay - timeSinceLast);
            }

            try {
                const result = await task.fn();
                this.globalSuccessCount++;

                if (this.globalSuccessCount >= this.successThreshold && this.globalBackoff > 0) {
                    this.globalBackoff--;
                    this.globalSuccessCount = 0;
                }

                this.lastExecutionTime = Date.now();
                task.resolve(result);
            } catch (err) {
                if (!this.shouldRetryOnError(err) || task.retryCount >= this.maxRetries) {
                    task.reject(err);
                } else {
                    this.globalBackoff = Math.min(this.globalBackoff + 1, this.maxBackoffExponent);
                    this.globalSuccessCount = 0;
                    this.lastExecutionTime = Date.now();

                    task.retryCount += 1;
                    this.tasks.set(task.key, task); // 重试时覆盖旧的，不会重复
                }
            }
        }

        this.running = false;
    }

    public clear() {
        this.tasks.clear();
    }

    private delay(ms: number): Promise<void> {
        return new Promise(res => setTimeout(res, ms));
    }
}
