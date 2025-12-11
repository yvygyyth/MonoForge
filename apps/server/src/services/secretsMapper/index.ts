import { singleton } from 'arg-singleton'
import { generateRSAKeyPair, loadRSAKeyPair, type RSAKeyPair } from '@/common/utils/crypto'
import { loadRSAKeyPairFromEnv } from './fix'
import { env } from '@/common/utils/envConfig'
/**
 * 通用密钥配置接口
 */
export interface SecretConfig<T = any> {
    /** 密钥类型标识 */
    keyType: string
    /** 密钥本体，可为字符串、对象等 */
    key: T
    /** 最后更新时间戳 */
    updatedAt: number
    /** 过期时间戳 */
    expiresAt: number
}

/**
 * 密钥类型枚举
 */
export enum SecretKey {
    JWT_RSA_KEY_PAIR = 'JWT_RSA_KEY_PAIR'
}

/**
 * 通用密钥定义接口
 */
export interface SecretDefinition<T = any> {
    /** 密钥生成函数 */
    generator: () => T
    /** TTL 毫秒 */
    ttl: number
    /** 描述 */
    description: string
}

const SECRET_CONFIG: Record<SecretKey, SecretDefinition<RSAKeyPair>> = {
    [SecretKey.JWT_RSA_KEY_PAIR]: {
        generator: () => {
            return env.isDevelopment ? loadRSAKeyPairFromEnv() : generateRSAKeyPair({ keySize: 2048 })
        },
        ttl: 6 * 30 * 24 * 60 * 60 * 1000, // 180天
        description: 'JWT Token RSA签名密钥对'
    }
} as const

/**
 * 密钥管理器单例类
 * 负责动态生成和管理密钥，按需检查过期并自动刷新
 */
class SecretsMapper {
    private secretsMap: Map<SecretKey, SecretConfig<any>> = new Map()

    constructor() {
        this.initializeSecrets()
    }

    /**
     * 初始化密钥
     */
    private initializeSecrets(): void {
        console.log('🔐 初始化密钥管理器...')

        // 遍历配置生成所有密钥
        for (const [keyType, definition] of Object.entries(SECRET_CONFIG)) {
            this.generateSecret(keyType as SecretKey)
        }

        console.log('✅ 密钥初始化完成')
    }

    /**
     * 生成密钥
     * @param keyType 密钥类型
     * @param customTTL 自定义TTL（可选）
     */
    private generateSecret<T>(keyType: SecretKey, customTTL?: number): void {
        const definition = SECRET_CONFIG[keyType]
        const ttl = customTTL ?? definition.ttl

        // 使用生成器函数生成密钥
        const key = definition.generator()
        const now = Date.now()
        const expiresAt = now + ttl

        // 获取旧的密钥
        const oldConfig = this.secretsMap.get(keyType)

        const config: SecretConfig<any> = {
            keyType: keyType,
            key,
            updatedAt: now,
            expiresAt
        }

        this.secretsMap.set(keyType, config)

        console.log(`🔑 密钥 ${keyType} 已生成，TTL: ${ttl}ms，过期时间: ${new Date(expiresAt).toLocaleString()}`)
    }

    /**
     * 获取密钥配置（自动检查过期并刷新）
     * @param keyType 密钥类型
     * @returns 密钥配置对象
     * @throws Error 如果密钥不存在或获取失败
     */
    public getSecret<T>(keyType: SecretKey): SecretConfig<T> {
        const config = this.secretsMap.get(keyType)
        if (!config) {
            throw new Error(`密钥 ${keyType} 不存在，系统初始化可能失败`)
        }

        // 轻量级过期检查
        const now = Date.now()
        if (now >= config.expiresAt) {
            console.log(`🔄 密钥 ${keyType} 已过期，刷新中...`)
            this.generateSecret(keyType)
            // 返回新生成的密钥
            const newConfig = this.secretsMap.get(keyType)
            if (!newConfig) {
                throw new Error(`密钥 ${keyType} 刷新失败`)
            }
            return newConfig as SecretConfig<T>
        }

        return config as SecretConfig<T>
    }

    /**
     * 获取密钥定义配置
     * @param keyType 密钥类型
     * @returns 密钥定义配置
     */
    public getSecretDefinition(keyType: SecretKey): SecretDefinition<any> {
        return SECRET_CONFIG[keyType]
    }

    /**
     * 手动刷新密钥
     * @param keyType 密钥类型
     * @param customTTL 自定义TTL，可选
     */
    public refreshSecret(keyType: SecretKey, customTTL?: number): void {
        console.log(`🔄 手动刷新密钥: ${keyType}`)
        this.generateSecret(keyType, customTTL)
    }

    /**
     * 刷新所有密钥
     */
    public refreshAllSecrets(): void {
        console.log('🔄 刷新所有密钥...')

        // 刷新所有密钥
        for (const keyType of Object.keys(SECRET_CONFIG)) {
            this.generateSecret(keyType as SecretKey)
        }

        console.log('✅ 所有密钥刷新完成')
    }

    /**
     * 检查密钥是否已过期
     * @param keyType 密钥类型
     * @returns 是否已过期
     */
    public isSecretExpired(keyType: SecretKey): boolean {
        const config = this.secretsMap.get(keyType)
        if (!config) return true

        const now = Date.now()
        return now >= config.expiresAt
    }

    /**
     * 获取密钥剩余有效时间（毫秒）
     * @param keyType 密钥类型
     * @returns 剩余时间，如果密钥不存在或已过期返回0
     */
    public getSecretTimeToExpire(keyType: SecretKey): number {
        const config = this.secretsMap.get(keyType)
        if (!config) return 0

        const now = Date.now()
        const timeLeft = config.expiresAt - now
        return Math.max(0, timeLeft)
    }

    /**
     * 获取所有密钥的状态信息
     */
    public getSecretsStatus(): Array<{ keyType: SecretKey; config: SecretConfig<any>; isExpired: boolean }> {
        const status: Array<{ keyType: SecretKey; config: SecretConfig<any>; isExpired: boolean }> = []

        for (const [keyType, config] of this.secretsMap.entries()) {
            status.push({
                keyType,
                config,
                isExpired: this.isSecretExpired(keyType)
            })
        }

        return status
    }
}

// 导出单例实例
export const singletonSecretsMapper = singleton(SecretsMapper)

// 导出单例实例
export const secretsMapper = new singletonSecretsMapper()

// 导出配置
export { SECRET_CONFIG }
