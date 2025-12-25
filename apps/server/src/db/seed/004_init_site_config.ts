import { siteConfigRepository } from '@/api/siteConfig/repository'
import { siteConfigService } from '@/api/siteConfig/service'
import { generateDefaultConfigItems } from '@zjasjs/types'
import { logger } from '@/server'
import type { SiteConfigInsertRow } from '@/api/siteConfig/type'

/**
 * 初始化网站配置种子数据
 * 创建默认的网站配置项（contact, company_base, ny_banner）
 *
 * 合并策略：
 * - 如果配置项不存在：使用默认值创建
 * - 如果配置项已存在：
 *   - value 字段：合并默认值和旧值（保留旧值，补充新字段）
 *   - description 和 form_config：直接覆盖为最新值
 */
export function initSiteConfigSeed(): void {
    try {
        const defaultConfigItems = generateDefaultConfigItems()

        // 获取数据库中已存在的所有配置项
        const existingConfigs = siteConfigService.getAllConfigs()

        const configsToInsert: SiteConfigInsertRow[] = defaultConfigItems.map((item) => {
            // 查找当前配置项是否已存在
            const existingConfig = existingConfigs.find((config) => config.key === item.key)

            let mergedValue = item.value

            if (existingConfig) {
                try {
                    // 解析数据库中已存在的 value
                    const oldValue = JSON.parse(existingConfig.value)
                    // 合并默认值和旧值：保留旧值，补充新字段
                    mergedValue = {
                        ...item.value,
                        ...oldValue
                    }
                } catch (parseError) {
                    // 如果解析失败，使用默认值
                    logger.warn(
                        `解析配置项 ${item.key} 的旧值失败，使用默认值: ${parseError instanceof Error ? parseError.message : String(parseError)}`
                    )
                }
            }

            return {
                key: item.key,
                value: JSON.stringify(mergedValue),
                description: item.description || '',
                form_config: JSON.stringify(item.form_config)
            }
        })

        // 传入 updateValue=true，确保合并后的 value 被更新
        siteConfigRepository.upsertConfigs(configsToInsert, true)

        logger.info(`已初始化 ${defaultConfigItems.length} 个默认网站配置项`)
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error)
        logger.error(`初始化网站配置种子数据失败: ${errorMessage}`)
        throw error
    }
}
