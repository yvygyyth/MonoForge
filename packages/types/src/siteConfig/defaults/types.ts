import { z } from 'zod'
import { DynamicFormConfig } from '../../dynamicForm/types'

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

// 轮播图 Schema
export const BannerConfigSchema = z.object({
    carousel: z.array(z.string()).default([]),
    banner: z.string().default('')
})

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
 * value 是配置对象本身，不是 JSON 字符串
 */
export interface DefaultConfigItem<T = any> {
    /** 配置项的 key */
    key: string
    /** 配置值对象 */
    value: T
    /** 配置项描述 */
    description: string
    form_config: DynamicFormConfig
}

/**
 * 所有配置类型的联合类型
 */
export type ConfigValue = ContactConfig | CompanyBaseConfig | BannerConfig

/**
 * 配置 key 到配置类型的映射
 */
export type ConfigKeyToValueMap = {
    [DefaultConfigKey.CONTACT]: ContactConfig
    [DefaultConfigKey.COMPANY_BASE]: CompanyBaseConfig
    [DefaultConfigKey.NY_BANNER]: BannerConfig
}

/**
 * 根据 key 获取对应的配置类型
 */
export type GetConfigValue<K extends DefaultConfigKey> = ConfigKeyToValueMap[K]

/**
 * 类型安全的默认配置项
 * 根据 key 自动推断 value 的类型
 */
export type TypedDefaultConfigItem<K extends DefaultConfigKey = DefaultConfigKey> = {
    key: K
    value: GetConfigValue<K>
    description: string
    form_config: string
}

/**
 * 创建默认配置项的辅助函数
 * 用于将配置对象转换为数据库插入格式（value 转为 JSON 字符串）
 */
export function createDefaultConfigItemForDb<T>(item: DefaultConfigItem<T>): {
    key: string
    value: string // JSON 字符串
    description: string
} {
    return {
        key: item.key,
        value: JSON.stringify(item.value),
        description: item.description
    }
}
