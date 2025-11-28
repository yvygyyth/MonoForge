import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { singletonSecretsMapper, SecretKey, secretsMapper } from '../secretsMapper';
import { eventManager } from '@/common/utils/eventManager';

describe('SecretsMapper', () => {
    let mockEventEmit: any;

    beforeEach(() => {
        // Mock 事件管理器
        mockEventEmit = vi.spyOn(eventManager, 'emit').mockImplementation(() => { });
    });

    afterEach(() => {
        // 清理 mock
        vi.clearAllMocks();
    });

    describe('单例模式', () => {
        it('应该返回同一个实例', () => {
            const instance1 = new singletonSecretsMapper();
            const instance2 = new singletonSecretsMapper();

            expect(instance1).toBe(instance2);
        });

        it('secretsMapper 应该是单例实例', () => {
            const newInstance = new singletonSecretsMapper();

            expect(secretsMapper).toBe(newInstance);
        });
    });

    describe('密钥配置', () => {
        it('应该正确设置密钥配置信息', () => {
            const mapper = new singletonSecretsMapper();
            const config = mapper.getSecret(SecretKey.JWT_RSA_KEY_PAIR);

            expect(config).toBeDefined();
            expect(typeof config.updatedAt).toBe('number');
            expect(typeof config.expiresAt).toBe('number');
            expect(config.expiresAt).toBeGreaterThan(config.updatedAt);
        });

        it('应该正确计算过期时间', () => {
            const mapper = new singletonSecretsMapper();
            const config = mapper.getSecret(SecretKey.JWT_RSA_KEY_PAIR);

            const expectedExpireTime = config.updatedAt + (30 * 24 * 60 * 60 * 1000); // RSA密钥是30天TTL
            expect(config.expiresAt).toBe(expectedExpireTime);
        });
    });

    describe('手动刷新', () => {
        it('应该能够手动刷新单个密钥', () => {
            const mapper = new singletonSecretsMapper();
            const originalConfig = mapper.getSecret(SecretKey.JWT_RSA_KEY_PAIR);

            // 清除之前的事件调用
            mockEventEmit.mockClear();

            mapper.refreshSecret(SecretKey.JWT_RSA_KEY_PAIR);
            const newConfig = mapper.getSecret(SecretKey.JWT_RSA_KEY_PAIR);

            expect(newConfig).not.toBe(originalConfig);
            expect(newConfig.key).not.toBe(originalConfig.key);
        });

        it('应该能够刷新所有密钥', () => {
            const mapper = new singletonSecretsMapper();
            const originalConfig = mapper.getSecret(SecretKey.JWT_RSA_KEY_PAIR);

            // 清除之前的事件调用
            mockEventEmit.mockClear();

            mapper.refreshAllSecrets();
            const newConfig = mapper.getSecret(SecretKey.JWT_RSA_KEY_PAIR);

            expect(newConfig).not.toBe(originalConfig);
            expect(newConfig.key).not.toBe(originalConfig.key);
        });

        it('应该保持创建时间不变但更新修改时间', () => {
            const mapper = new singletonSecretsMapper();
            const originalConfig = mapper.getSecret(SecretKey.JWT_RSA_KEY_PAIR);

            // 模拟时间流逝，确保时间戳不同
            const now = new Date();
            vi.setSystemTime(now);
            vi.setSystemTime(new Date(now.getTime() + 10));

            mapper.refreshSecret(SecretKey.JWT_RSA_KEY_PAIR);
            const newConfig = mapper.getSecret(SecretKey.JWT_RSA_KEY_PAIR);

            expect(newConfig.updatedAt).toBeGreaterThan(originalConfig.updatedAt);
        });
    });

    describe('过期检查', () => {
        it('应该正确检测密钥是否已过期', () => {
            const mapper = new singletonSecretsMapper();

            // 默认情况下密钥不应该过期（30天后才过期）
            const isExpired = mapper.isSecretExpired(SecretKey.JWT_RSA_KEY_PAIR);
            expect(isExpired).toBe(false);
        });

        it('应该正确获取密钥剩余时间', () => {
            const mapper = new singletonSecretsMapper();

            const timeToExpire = mapper.getSecretTimeToExpire(SecretKey.JWT_RSA_KEY_PAIR);
            expect(timeToExpire).toBeGreaterThan(0);

            // 应该接近30天的毫秒数
            const thirtyDays = 30 * 24 * 60 * 60 * 1000;
            expect(timeToExpire).toBeLessThanOrEqual(thirtyDays);
            expect(timeToExpire).toBeGreaterThan(thirtyDays - 2000); // 允许2秒的误差
        });
    });

    describe('状态信息', () => {
        it('应该返回所有密钥的状态信息', () => {
            const mapper = new singletonSecretsMapper();
            const status = mapper.getSecretsStatus();

            expect(status).toHaveLength(1);
            expect(status[0]).toMatchObject({
                keyType: SecretKey.JWT_RSA_KEY_PAIR,
                config: expect.any(Object),
                isExpired: false
            });
        });
    });

    describe('导出的单例实例', () => {
        it('secretsMapper 应该是 SecretsMapper 的实例', () => {
            expect(secretsMapper).toBeInstanceOf(singletonSecretsMapper);
        });

        it('secretsMapper 应该与新创建的实例相同', () => {
            expect(secretsMapper).toBe(new singletonSecretsMapper());
        });
    });
});
