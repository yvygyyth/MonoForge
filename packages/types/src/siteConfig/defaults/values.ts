import type { DefaultConfigItem, ContactConfig, CompanyBaseConfig, BannerConfig } from './types'
import { ContactConfigSchema, CompanyBaseConfigSchema, BannerConfigSchema } from './types'
import { DefaultConfigKey, createDefaultConfigItems } from './types'

/**
 * 默认联系方式配置的值
 */
export const defaultContactConfig: ContactConfig = {
    phone: '',
    tel: '',
    email: '',
    address: '',
    wechat_qr: '',
    weibo_qr: ''
}

/**
 * 默认公司基础信息配置的值
 */
export const defaultCompanyBaseConfig: CompanyBaseConfig = {
    company_name: '',
    logo: '',
    slogan: '',
    icp: '',
    copyright: ''
}

/**
 * 默认轮播图配置的值
 */
export const defaultBannerConfig: BannerConfig = []

/**
 * 验证联系方式配置值是否符合 Schema
 */
export function validateContactConfig(config: unknown): ContactConfig {
    return ContactConfigSchema.parse(config)
}

/**
 * 验证公司基础信息配置值是否符合 Schema
 */
export function validateCompanyBaseConfig(config: unknown): CompanyBaseConfig {
    return CompanyBaseConfigSchema.parse(config)
}

/**
 * 验证轮播图配置值是否符合 Schema
 */
export function validateBannerConfig(config: unknown): BannerConfig {
    return BannerConfigSchema.parse(config)
}

/**
 * 生成默认配置项列表（不包含 form_config）
 * form_config 的生成逻辑应该在服务端种子文件中
 */
export function generateDefaultConfigItems(): DefaultConfigItem[] {
    const contactConfig = validateContactConfig(defaultContactConfig)
    const companyBaseConfig = validateCompanyBaseConfig(defaultCompanyBaseConfig)
    const bannerConfig = validateBannerConfig(defaultBannerConfig)

    return createDefaultConfigItems([
        {
            key: DefaultConfigKey.CONTACT,
            config: contactConfig,
            description: '联系方式配置（电话、邮箱、地址、微信二维码、微博二维码等）'
        },
        {
            key: DefaultConfigKey.COMPANY_BASE,
            config: companyBaseConfig,
            description: '公司基础信息（公司名称、Logo、标语、ICP备案号、版权所有等）'
        },
        {
            key: DefaultConfigKey.NY_BANNER,
            config: bannerConfig,
            description: '轮播图配置（各种背景图、轮播图）'
        }
    ])
}
