import { env } from "./envConfig";
import { HttpsProxyAgent } from 'https-proxy-agent';

const Local = 'http://127.0.0.1'


/**
 * 获取代理地址
 */
export function getProxyUrl(): string | undefined {
    const addr = env.PROXY;
    const isPortValid = (/^\d+$/.test(addr));
    return addr && isPortValid
        ? `${Local}:${addr}`
        : undefined;
}

export function getProxyAgent(): HttpsProxyAgent<string> | undefined {
    const proxyUrl = getProxyUrl();
    return proxyUrl ? new HttpsProxyAgent(proxyUrl) : undefined
}
