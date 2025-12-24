import type { SiteConfigResponse, SiteConfigWithFormResponse, QuerySiteConfigsRequest } from '@zjasjs/types'
import type { PaginatedResult } from '@/common/utils/db/queryBuilder'
import { SiteConfigRepository } from '@/api/siteConfig/repository'
import { logger } from '@/server'
import { DefaultConfigKey } from '@zjasjs/types'
import { ContactConfigSchema, CompanyBaseConfigSchema, BannerConfigSchema } from '@zjasjs/types'
import type { z } from 'zod'

export class SiteConfigService {
    private siteConfigRepository: SiteConfigRepository

    /**
     * 配置项 key 到校验 Schema 的映射
     */
    private readonly configSchemaMap: Record<string, z.ZodSchema> = {
        [DefaultConfigKey.CONTACT]: ContactConfigSchema,
        [DefaultConfigKey.COMPANY_BASE]: CompanyBaseConfigSchema,
        [DefaultConfigKey.NY_BANNER]: BannerConfigSchema
    }

    constructor(repository: SiteConfigRepository = new SiteConfigRepository()) {
        this.siteConfigRepository = repository
    }

    /**
     * 获取所有配置项
     */
    getAllConfigs(): SiteConfigResponse[] {
        try {
            return this.siteConfigRepository.findAllConfigs()
        } catch (ex) {
            const errorMessage = `Error finding all site configs: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 分页获取配置项（支持搜索和筛选，包含form_config）
     */
    queryConfigs(params: QuerySiteConfigsRequest): PaginatedResult<SiteConfigWithFormResponse> {
        try {
            return this.siteConfigRepository.queryConfigsByParams(params)
        } catch (ex) {
            const errorMessage = `Error querying site configs: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 更新配置项（通过key）
     * 后台只能修改value字段，且value必须符合对应配置类型
     * 这是统一的更新方法，无论是通过ID还是key，最终都会调用这个方法
     *
     * 客户端更新：直接覆盖，通过类型校验后保存
     * 服务端更新：使用种子文件中的 mergeConfigWithDefaults 合并默认值和旧配置
     */
    updateConfigByKey(key: string, value: unknown): void {
        try {
            const valueString = typeof value === 'string' ? value : JSON.stringify(value)
            // 客户端更新：直接使用前端传的值，通过类型校验后覆盖
            this.validateConfigValue(key, valueString)

            this.siteConfigRepository.updateConfigByKey({
                key,
                value
            })
        } catch (ex) {
            const errorMessage = `Error updating site config by key '${key}': ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 验证配置值是否符合对应配置类型
     */
    private validateConfigValue(key: string, value: string): void {
        try {
            const parsedValue = JSON.parse(value)

            const schema = this.configSchemaMap[key]
            if (!schema) {
                throw new Error(`No validation schema found for config key '${key}'`)
            }

            schema.parse(parsedValue)
        } catch (ex) {
            if (ex instanceof SyntaxError) {
                throw new Error(`Invalid JSON format: ${(ex as Error).message}`)
            }
            throw new Error(`Config value does not match expected schema for key '${key}': ${(ex as Error).message}`)
        }
    }
}

export const siteConfigService = new SiteConfigService()
