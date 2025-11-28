export type Requestor = 'get' | 'post' | 'put' | 'delete'

export interface FetchConfig<D = any> {
    url?: string;
    method?: Requestor;
    baseURL?: string;
    headers?: Record<string, any>;
    params?: Record<string, any> | string;
    data?: D;
    timeout?: number;
    validateStatus?: ((status: number) => boolean) | null;
    signal?: AbortSignal;
    agent?: any; // 适用于 Node.js 环境的代理
}

export type FetchUnifiedConfig<D = any> = FetchConfig<D> & {
    url: string;
    method: Requestor;
}

// 简化的拦截器类型
export interface RequestInterceptor {
    (config: FetchUnifiedConfig): FetchUnifiedConfig | Promise<FetchUnifiedConfig>;
}

export interface ResponseInterceptor {
    (response: any): any | Promise<any>;
}

export interface ErrorInterceptor {
    (error: any): any | Promise<any>;
}