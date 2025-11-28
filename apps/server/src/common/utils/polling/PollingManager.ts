export type AddFunction = <T>(fn: () => Promise<T>) => Promise<T>;

type Task<T = any> = {
    fn: () => Promise<T>;
    resolve: (val: T) => void;
    reject: (err: any) => void;
    retryCount: number;
};

type ShouldRetryFn = (error: any) => boolean;

interface PollingSchedulerOptions {
    minDelay: number;
    shouldRetryOnError?: ShouldRetryFn;
    maxRetries?: number;
}

export class PollingScheduler {
    private tasks: Task[] = [];
    private running = false;
    private readonly minDelay: number;
    private readonly shouldRetryOnError: ShouldRetryFn;
    private readonly maxRetries: number;

    private globalBackoff = 0;
    private globalSuccessCount = 0;
    private lastExecutionTime = 0;

    private readonly backoffExponent: number = 2;
    private readonly maxBackoffExponent: number = 5;
    private readonly successThreshold: number = 2;

    constructor(options: PollingSchedulerOptions) {
        this.minDelay = options.minDelay;
        this.maxRetries = options.maxRetries ?? 5;
        this.shouldRetryOnError = options.shouldRetryOnError ?? (() => true);
    }

    public readonly add: AddFunction = <T>(fn: () => Promise<T>): Promise<T> => {
        return new Promise<T>((resolve, reject) => {
            this.tasks.push({ fn, resolve, reject, retryCount: 0 });
            this.run();
        });
    };

    private async run() {
        if (this.running) return;
        this.running = true;

        while (this.tasks.length > 0) {
            const task = this.tasks.shift()!;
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

                    // 增加 retry 次数并重新排队
                    task.retryCount += 1;
                    this.tasks.push(task);
                }
            }
        }

        this.running = false;
    }

    public clear() {
        this.tasks = [];
    }

    private delay(ms: number): Promise<void> {
        return new Promise(res => setTimeout(res, ms));
    }
}
