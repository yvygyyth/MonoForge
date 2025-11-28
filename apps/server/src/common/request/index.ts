import createRequestor from './imp';
import type { FetchConfig } from './type';
import { getProxyAgent } from '@/common/utils/proxy';

// 创建 axios 实例
const freeConfig: FetchConfig = {
    baseURL: '',
    timeout: 1000 * 60 * 5,
    validateStatus: (status) => status >= 200 && status < 300,
    agent: getProxyAgent()
}

const free_instance = createRequestor(freeConfig);


export { free_instance }