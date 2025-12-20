import { siteConfigRepository } from '@/api/siteConfig/repository'
import { generateDefaultConfigItems, DefaultConfigKey } from '@zjasjs/types'
import { logger } from '@/server'
import type { SiteConfigInsertRow } from '@/api/siteConfig/type'

/**
 * 生成动态表单配置
 * 根据配置项的 key 生成对应的表单配置
 */
function generateFormConfig(key: string): string {
    switch (key) {
        case DefaultConfigKey.CONTACT:
            return JSON.stringify([
                { field: 'phone', label: '电话', type: 'text' },
                { field: 'tel', label: '座机', type: 'text' },
                { field: 'email', label: '邮箱', type: 'text' },
                { field: 'address', label: '地址', type: 'text' },
                { field: 'wechat_qr', label: '微信二维码', type: 'image' },
                { field: 'weibo_qr', label: '微博二维码', type: 'image' }
            ])
        case DefaultConfigKey.COMPANY_BASE:
            return JSON.stringify([
                { field: 'company_name', label: '公司名称', type: 'text' },
                { field: 'logo', label: 'Logo', type: 'image' },
                { field: 'slogan', label: '标语', type: 'text' },
                { field: 'icp', label: 'ICP备案号', type: 'text' },
                { field: 'copyright', label: '版权所有', type: 'text' }
            ])
        case DefaultConfigKey.NY_BANNER:
            return JSON.stringify([{ field: 'ny_banner', label: '轮播图', type: 'array_image' }])
        default:
            return JSON.stringify([])
    }
}

/**
 * 初始化网站配置种子数据
 * 创建默认的网站配置项（contact, company_base, ny_banner）
 */
export function initSiteConfigSeed(): void {
    try {
        const defaultConfigItems = generateDefaultConfigItems()
        const configsToInsert: SiteConfigInsertRow[] = defaultConfigItems.map((item) => ({
            key: item.key,
            value: item.value,
            description: item.description || null,
            form_config: generateFormConfig(item.key)
        }))

        // 使用 upsert 方法，如果存在则更新，不存在则创建
        siteConfigRepository.upsertConfigs(configsToInsert)
        logger.info(`Initialized ${defaultConfigItems.length} default site config items`)
    } catch (error) {
        logger.error(`Failed to initialize site config seed: ${(error as Error).message}`)
        throw error
    }
}
