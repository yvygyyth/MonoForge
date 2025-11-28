import mitt, { type Emitter } from 'mitt';
import type { EventMap } from './types';

// 创建事件管理器实例
export const eventManager: Emitter<EventMap> = mitt<EventMap>();
export * from './types';



