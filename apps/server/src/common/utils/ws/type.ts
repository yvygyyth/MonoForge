
import type WebSocket from 'ws';
import { createHeartbeat } from './autoHeartbeat'

export type Key = string;

export interface WebSocketOptions {
    onOpen?: () => void;
    onMessage?: (data: any) => void;
    onClose?: (code: number, reason: Buffer) => void;
    onError?: (error: Error) => void;
    onPong?: (data: any) => string | object | void;
    beforeReconnect?: () => { url: string } | void;
    headers?: Record<string, string>;
    heartbeat?: HeartbeatOptions<any>;
}

/** 连接状态 */
export enum ConnectionState {
    CONNECTING = 'connecting',
    OPEN = 'open',
    CLOSING = 'closing',
    CLOSED = 'closed',
    RECONNECTING = 'reconnecting',
}

/** 保存连接的上下文 */
export interface ConnectionContext {
    ws: WebSocket;
    state: ConnectionState;
    config: {
        url: string;
        options: WebSocketOptions;
        heartbeat: Heartbeat<any> | null;
    };
}

export type HeartbeatSend<T extends any> = (data: T) => any | Promise<any>

export interface HeartbeatOptions<T> {
    /** 启动后首次心跳的延迟时间（ms） */
    delay?: number;
    /** 每次心跳的间隔时间（ms） */
    interval?: number;
    /** 心跳数据：固定值或返回值函数（可异步） */
    payload: T | (() => T | Promise<T>);
    send: HeartbeatSend<T>;
}

export type Heartbeat<T> = ReturnType<typeof createHeartbeat<T>>;