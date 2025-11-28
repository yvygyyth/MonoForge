import WebSocket from 'ws';
import { HttpsProxyAgent } from 'https-proxy-agent';
import pako from 'pako';
import { createHeartbeat } from './autoHeartbeat';
import { Key, WebSocketOptions, ConnectionState, ConnectionContext } from './type';
export class WebSocketManager {
    /** key -> connection context */
    private connections: Map<Key, ConnectionContext> = new Map();

    /** 重连次数单独维护 */
    private reconnectAttempts: Map<Key, number> = new Map();

    /** 最大重连次数、重连延迟(ms) */
    private maxReconnectCount = 10;
    private reconnectDelay = 3000;

    /** 可选代理 agent */
    private agent?: HttpsProxyAgent<string>;

    constructor(proxy?: string) {
        this.agent = proxy ? new HttpsProxyAgent(proxy) : undefined;
    }

    /**
     * 检查 WebSocket 连接是否可复用
     * - 状态为 OPEN 或 CONNECTING 时认为可复用
     * - WebSocket 的 readyState 也需要正常
     */
    private isConnectionReusable(ctx: ConnectionContext): boolean {
        const { ws, state } = ctx;

        // 检查连接状态
        if (state !== ConnectionState.OPEN && state !== ConnectionState.CONNECTING) {
            return false;
        }

        // 检查 WebSocket 的原生状态
        if (ws.readyState === WebSocket.CLOSED || ws.readyState === WebSocket.CLOSING) {
            return false;
        }

        return true;
    }

    /**
     * 创建/重建连接
     * - 若已存在同名连接且状态合格，直接返回现有连接（复用策略）
     * - 若连接状态不合格，先关闭旧连接，然后创建新连接
     */
    createConnection(name: Key, url: string, options: WebSocketOptions = {}): WebSocket {
        // 如果已有同名连接，检查是否可复用
        const existing = this.connections.get(name);
        if (existing) {
            if (this.isConnectionReusable(existing)) {
                console.log(`[${String(name)}] 复用现有连接 (state: ${existing.state}, readyState: ${existing.ws.readyState})`);
                return existing.ws;
            } else {
                console.log(`[${String(name)}] 现有连接状态不合格 (state: ${existing.state}, readyState: ${existing.ws.readyState})，销毁重建`);
                this.closeConnection(name, 1000, 'recreating-connection');
            }
        }

        const ws = new WebSocket(url, {
            agent: this.agent,
            handshakeTimeout: 60000,
            headers: options.headers,
        });

        // 创建死板心跳
        const heartbeat = options.heartbeat ? createHeartbeat(options.heartbeat) : null;

        // 初始化上下文并放入 map（在 onclose 时依赖 connections map 的存在性判断是否重连）
        const context: ConnectionContext = {
            ws,
            state: ConnectionState.CONNECTING,
            config: { url, options, heartbeat },
        };
        this.connections.set(name, context);

        // 事件 - open
        ws.on('open', () => {
            context.state = ConnectionState.OPEN;
            // 成功连接后清零重连计数
            this.reconnectAttempts.set(name, 0);
            console.log(`[${String(name)}] Connected: ${url}`);
            // 启动心跳
            heartbeat?.start();
            options.onOpen?.();
        });

        // 事件 - message（支持 gzip 解压）
        ws.on('message', (data: WebSocket.RawData) => {
            try {
                const buffer = (data instanceof Buffer) ? data : Buffer.from(data as any);
                let text: string;
                try {
                    // 先尝试解 gzip
                    text = pako.ungzip(buffer, { to: 'string' });
                } catch {
                    // 非 gzip，直接转 string
                    text = buffer.toString();
                }
                try {
                    const json = JSON.parse(text);
                    options.onMessage?.(json);
                } catch {
                    options.onMessage?.(text);
                }
            } catch (e) {
                console.error(`[${String(name)}] Message handling error:`, e);
            }
        });

        // 事件 - pong（若服务器发送 ping，ws 库会触发 pong；或你自己收到 pong）
        ws.on('pong', (data: any) => {
            try {
                const resp = options.onPong?.(data);
                if (resp) {
                    this.send(name, resp);
                }
            } catch (e) {
                console.error(`[${String(name)}] onPong handler error:`, e);
            }
        });

        // 事件 - error
        ws.on('error', (err: Error) => {
            console.error(`[${String(name)}] WebSocket error:`, err?.message);
            options.onError?.(err);
        });

        // 事件 - close：关键逻辑，依据 connections map 的存在性判断是否重连
        ws.on('close', (code: number, reason: Buffer) => {
            context.state = ConnectionState.CLOSED;
            console.warn(`[${String(name)}] Closed: ${code} - ${reason.toString()}`);
            // 停止心跳
            heartbeat?.stop();
            // 如果 connections 中仍然存在该 name（表示我们**没有**在主动 closeConnection 中删除它），则尝试重连
            // 否则视为主动关闭（用户调用 closeConnection），不会重连
            const stillExists = this.connections.has(name);
            if (stillExists) {
                // beforeReconnect 可能返回新的 url
                try {
                    const newOptions = options.beforeReconnect?.();
                    if (newOptions && this.connections.has(name)) {
                        // 更新 url（如果需要）
                        this.connections.get(name)!.config.url = newOptions.url;
                    }
                } catch (e) {
                    console.error(`[${String(name)}] beforeReconnect error:`, e);
                }
                // 发起重连
                this.reconnect(name);
            } else {
                // 已主动删除上下文，触发 onClose 回调（主动关闭）
                options.onClose?.(code, reason);
            }
        });

        return ws;
    }

    /**
     * 重连逻辑：基于 connections map 查到 config，检查重连次数限制然后创建新连接
     */
    reconnect(name: Key): void {
        const ctx = this.connections.get(name);
        if (!ctx) {
            console.warn(`[${String(name)}] No context to reconnect`);
            return;
        }

        const attempts = this.reconnectAttempts.get(name) ?? 0;
        if (attempts >= this.maxReconnectCount) {
            console.warn(`[${String(name)}] Reconnect attempts reached limit (${attempts})`);
            return;
        }

        this.reconnectAttempts.set(name, attempts + 1);
        ctx.state = ConnectionState.RECONNECTING;

        console.log(`[${String(name)}] Reconnecting in ${this.reconnectDelay}ms (attempt ${attempts + 1})...`);

        // 保存配置信息
        const config = { ...ctx.config };

        // 先从map中删除旧的context，避免createConnection中的重复关闭逻辑
        this.connections.delete(name);

        setTimeout(() => {
            // 使用保存的 config 创建新连接（旧的 ws 会在 close 后 GC）
            try {
                this.createConnection(name, config.url, config.options);
            } catch (e) {
                console.error(`[${String(name)}] Reconnect createConnection error:`, e);
            }
        }, this.reconnectDelay);
    }

    /**
     * 发送消息（string 或 object）
     */
    send(name: Key, data: string | object): boolean {
        const ctx = this.connections.get(name);
        if (!ctx) {
            console.error(`[${String(name)}] send failed: no connection`);
            return false;
        }
        const ws = ctx.ws;
        if (ws.readyState !== WebSocket.OPEN) {
            console.error(`[${String(name)}] send failed: readyState=${ws.readyState} status=${this.connections.get(name)?.state} reconnectAttempts=${this.reconnectAttempts.get(name)}`);
            return false;
        }

        const payload = typeof data === 'string' ? data : JSON.stringify(data);
        try {
            ws.send(payload);
            return true;
        } catch (e) {
            console.error(`[${String(name)}] send error:`, e);
            return false;
        }
    }

    /**
     * 主动关闭连接 —— 会删除 connections map，因而 on('close') 会认为是手动关闭（不会自动重连）
     */
    closeConnection(name: Key, code = 1000, reason = ''): void {
        const ctx = this.connections.get(name);
        if (!ctx) return;

        try {
            ctx.state = ConnectionState.CLOSING;
            ctx.ws.close(code, reason);
        } catch (e) {
            console.warn(`[${String(name)}] close error:`, e);
        }

        // 从 map 中删除上下文以表明该连接是“主动关闭”的
        this.connections.delete(name);

        // 清理重连计数
        this.reconnectAttempts.delete(name);

        console.log(`[${String(name)}] closeConnection invoked (deleted context)`);
    }

    /**
     * 获取连接状态（如果不存在则返回 undefined）
     */
    getConnectionState(name: Key): ConnectionState | undefined {
        return this.connections.get(name)?.state;
    }

    /**
     * 关闭所有连接（主动关闭）
     */
    closeAllConnections(): void {
        for (const [name, ctx] of Array.from(this.connections.entries())) {
            try {
                ctx.state = ConnectionState.CLOSING;
                ctx.ws.close(1000, 'closeAllConnections');
            } catch (e) {
                console.warn(`[${String(name)}] closeAll error:`, e);
            }
            // 删除上下文与重连记录
            this.connections.delete(name);
            this.reconnectAttempts.delete(name);
            console.log(`[${String(name)}] closed by closeAllConnections`);
        }
    }

    /**
     * 可选：设置最大重连次数（可以在运行时调整）
     */
    setMaxReconnectCount(count: number) {
        this.maxReconnectCount = Math.max(0, Math.floor(count));
    }

    setReconnectDelay(ms: number) {
        this.reconnectDelay = Math.max(0, Math.floor(ms));
    }

    /**
     * 便捷：获取当前重连次数
     */
    getReconnectAttempts(name: Key): number {
        return this.reconnectAttempts.get(name) ?? 0;
    }
}

import { getProxyUrl } from '@/common/utils/proxy';
export const webSocketManager = new WebSocketManager(getProxyUrl());
export * from './type';