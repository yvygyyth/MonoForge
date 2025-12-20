import { z } from 'zod'

/**
 * 默认网站配置的类型定义
 */

// 联系方式 Schema
export const ContactConfigSchema = z.object({
    phone: z.string().default(''),
    tel: z.string().default(''),
    email: z.string().default(''),
    address: z.string().default(''),
    wechat_qr: z.string().default(''), // 微信二维码图片URL
    weibo_qr: z.string().default('') // 微博二维码图片URL
})

// 公司基础信息 Schema
export const CompanyBaseConfigSchema = z.object({
    company_name: z.string().default(''),
    logo: z.string().default(''), // Logo图片URL
    slogan: z.string().default(''),
    icp: z.string().default(''),
    copyright: z.string().default('')
})

// 轮播图 Schema（纯字符串数组，每个字符串为图片URL）
export const BannerConfigSchema = z.array(z.string()).default([])

// 从 Schema 推断类型
export type ContactConfig = z.infer<typeof ContactConfigSchema>
export type CompanyBaseConfig = z.infer<typeof CompanyBaseConfigSchema>
export type BannerConfig = z.infer<typeof BannerConfigSchema>

/**
 * 默认配置项的 key 枚举
 */
export enum DefaultConfigKey {
    CONTACT = 'contact',
    COMPANY_BASE = 'company_base',
    NY_BANNER = 'ny_banner'
}

/**
 * 默认配置项的定义（不包含 form_config，form_config 由服务端生成）
 */
export interface DefaultConfigItem {
    key: string
    value: string // JSON字符串
    description: string
}

/**
 * 泛型：根据配置类型和key生成配置项
 */
export function createDefaultConfigItem<T = any>(key: string, config: T, description: string): DefaultConfigItem {
    return {
        key,
        value: JSON.stringify(config),
        description
    }
}

/**
 * 泛型：批量生成默认配置项
 */
export function createDefaultConfigItems(
    configs: Array<{ key: string; config: any; description: string }>
): DefaultConfigItem[] {
    return configs.map(({ key, config, description }) => createDefaultConfigItem(key, config, description))
}
