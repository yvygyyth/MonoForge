import fetch, { RequestInit, Response } from 'node-fetch';
import type {
    FetchConfig,
    FetchUnifiedConfig,
    RequestInterceptor,
    ResponseInterceptor,
    ErrorInterceptor,
} from './type';

function createRequestor(defaultConfig: FetchConfig = {}) {
    let currentConfig = { ...defaultConfig };
    const requestInterceptors: RequestInterceptor[] = [];
    const responseInterceptors: ResponseInterceptor[] = [];
    const errorInterceptors: ErrorInterceptor[] = [];

    const requestor = async <R = any, D = any>(config: FetchUnifiedConfig<D>): Promise<R> => {
        try {
            // 请求拦截器
            let processedConfig = { ...currentConfig, ...config };
            for (const interceptor of requestInterceptors) {
                processedConfig = await interceptor(processedConfig);
            }

            const {
                url,
                method = 'get',
                baseURL = '',
                headers = {},
                params = {},
                data,
                timeout = 0,
                validateStatus = null,
                signal,
                agent,
            } = processedConfig;

            // 处理 query 参数
            let queryString = '';
            if (typeof params === 'string') {
                queryString = params ? `?${params}` : '';
            } else if (params && typeof params === 'object' && Object.keys(params).length > 0) {
                queryString = `?${new URLSearchParams(
                    Object.entries(params).reduce((acc, [k, v]) => {
                        acc[k] = String(v);
                        return acc;
                    }, {} as Record<string, string>)
                ).toString()}`;
            }
            const fullUrl = (baseURL || currentConfig.baseURL || '') + url + queryString;

            // GET/HEAD 不带 body
            const upperMethod = method.toUpperCase();
            const requestOptions: RequestInit = {
                method: upperMethod,
                headers: {
                    'Content-Type': 'application/json',
                    ...currentConfig.headers,
                    ...headers,
                },
                body: (data && !['GET', 'HEAD'].includes(upperMethod))
                    ? JSON.stringify(data)
                    : undefined,
                signal,
                ...(agent ? { agent } : {}),
            };

            let response: Response;
            if (timeout > 0) {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), timeout);
                try {
                    response = await fetch(fullUrl, { ...requestOptions, signal: controller.signal });
                } finally {
                    clearTimeout(timeoutId);
                }
            } else {
                response = await fetch(fullUrl, requestOptions);
            }

            // validateStatus 检查
            if (validateStatus && !validateStatus(response.status)) {
                const data = await response.text();
                console.error(data);
                return Promise.reject(data);
            }

            // 自动识别响应类型
            let responseData: any;
            const contentType = response.headers.get('content-type') || '';
            if (contentType.includes('application/json')) {
                try {
                    responseData = await response.json();
                } catch {
                    responseData = null;
                }
            } else {
                responseData = await response.text();
            }

            // 响应拦截器
            let processedResponse: R = responseData as R;
            for (const interceptor of responseInterceptors) {
                processedResponse = await interceptor(processedResponse) as R;
            }

            return processedResponse;
        } catch (error) {
            // 保留原始错误信息
            let processedError = error instanceof Error ? error : new Error(String(error));
            for (const interceptor of errorInterceptors) {
                processedError = await interceptor(processedError);
            }
            return Promise.reject(processedError);
        }
    };

    requestor.interceptors = {
        request: {
            use: (interceptor: RequestInterceptor) => {
                requestInterceptors.push(interceptor);
                return requestInterceptors.length - 1;
            }
        },
        response: {
            use: (interceptor: ResponseInterceptor) => {
                responseInterceptors.push(interceptor);
                return responseInterceptors.length - 1;
            }
        },
        error: {
            use: (interceptor: ErrorInterceptor) => {
                errorInterceptors.push(interceptor);
                return errorInterceptors.length - 1;
            }
        }
    };

    return requestor;
}

export default createRequestor;
