import { siteConfigRepository } from '@/api/siteConfig/repository'
import { generateDefaultConfigItems } from '@zjasjs/types'
import { logger } from '@/server'
import type { SiteConfigInsertRow } from '@/api/siteConfig/type'

/**
 * 初始化网站配置种子数据
 * 创建默认的网站配置项（contact, company_base, ny_banner）
 */
export function initSiteConfigSeed(): void {
    try {
        const defaultConfigItems = generateDefaultConfigItems()

        const configsToInsert: SiteConfigInsertRow[] = defaultConfigItems.map((item) => ({
            key: item.key,
            value: JSON.stringify(item.value),
            description: item.description || '',
            form_config: JSON.stringify(item.form_config)
        }))

        siteConfigRepository.upsertConfigs(configsToInsert)

        logger.info(`已初始化 ${defaultConfigItems.length} 个默认网站配置项`)
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error)
        logger.error(`初始化网站配置种子数据失败: ${errorMessage}`)
        throw error
    }
}
