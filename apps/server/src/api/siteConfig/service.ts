import type {
    SiteConfigResponse,
    SiteConfigWithFormResponse,
    CreateSiteConfigRequest,
    UpdateSiteConfigRequest,
    QuerySiteConfigsRequest,
    GetSiteConfigsByKeysRequest,
    UpsertSiteConfigsRequest
} from '@zjasjs/types'
import type { PaginatedResult } from '@/common/utils/db/queryBuilder'
import { SiteConfigRepository } from '@/api/siteConfig/repository'
import { logger } from '@/server'
import { DefaultConfigKey } from '@zjasjs/types'
import { ContactConfigSchema, CompanyBaseConfigSchema, BannerConfigSchema } from '@zjasjs/types'

export class SiteConfigService {
    private siteConfigRepository: SiteConfigRepository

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
     * 根据ID获取配置项
     */
    getConfigById(id: number): SiteConfigResponse | null {
        try {
            return this.siteConfigRepository.findConfigById(id)
        } catch (ex) {
            const errorMessage = `Error finding site config with id ${id}: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 根据key获取配置项
     */
    getConfigByKey(key: string): SiteConfigResponse | null {
        try {
            return this.siteConfigRepository.findConfigByKey(key)
        } catch (ex) {
            const errorMessage = `Error finding site config with key ${key}: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 根据多个key获取配置项
     */
    getConfigsByKeys(params: GetSiteConfigsByKeysRequest): SiteConfigResponse[] {
        try {
            if (params.keys.length === 0) {
                return []
            }
            return this.siteConfigRepository.findConfigsByKeys(params.keys)
        } catch (ex) {
            const errorMessage = `Error finding site configs by keys: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 创建配置项
     */
    createConfig(params: CreateSiteConfigRequest): SiteConfigResponse {
        try {
            // 检查key是否已存在
            if (this.siteConfigRepository.keyExists(params.key)) {
                throw new Error(`Site config with key '${params.key}' already exists`)
            }

            return this.siteConfigRepository.createConfig(params)
        } catch (ex) {
            const errorMessage = `Error creating site config: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 更新配置项（通过ID）
     */
    updateConfig(params: UpdateSiteConfigRequest): SiteConfigResponse {
        try {
            // 检查配置是否存在
            const existing = this.siteConfigRepository.findConfigById(params.id)
            if (!existing) {
                throw new Error('Site config not found')
            }

            return this.siteConfigRepository.updateConfig(params)
        } catch (ex) {
            const errorMessage = `Error updating site config: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 更新配置项（通过key）
     * 后台只能修改value字段，且value必须符合对应配置类型
     */
    updateConfigByKey(key: string, params: { value: string }): SiteConfigResponse {
        try {
            // 检查配置是否存在
            const existing = this.siteConfigRepository.findConfigByKey(key)
            if (!existing) {
                throw new Error(`Site config with key '${key}' not found`)
            }

            // 验证value是否符合对应配置类型
            this.validateConfigValue(key, params.value)

            return this.siteConfigRepository.updateConfigByKey({
                key,
                value: params.value
            })
        } catch (ex) {
            const errorMessage = `Error updating site config by key '${key}': ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 删除配置项
     */
    deleteConfig(id: number): boolean {
        try {
            const success = this.siteConfigRepository.deleteConfig(id)
            if (!success) {
                throw new Error('Failed to delete site config')
            }
            return true
        } catch (ex) {
            const errorMessage = `Error deleting site config with id ${id}: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 根据key删除配置项
     */
    deleteConfigByKey(key: string): boolean {
        try {
            const success = this.siteConfigRepository.deleteConfigByKey(key)
            if (!success) {
                throw new Error(`Failed to delete site config with key '${key}'`)
            }
            return true
        } catch (ex) {
            const errorMessage = `Error deleting site config with key '${key}': ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 批量创建或更新配置项（如果key存在则更新，不存在则创建）
     */
    upsertConfigs(params: UpsertSiteConfigsRequest): void {
        try {
            this.siteConfigRepository.upsertConfigs(params.configs)
        } catch (ex) {
            const errorMessage = `Error upserting site configs: ${(ex as Error).message}`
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

            switch (key) {
                case DefaultConfigKey.CONTACT:
                    ContactConfigSchema.parse(parsedValue)
                    break
                case DefaultConfigKey.COMPANY_BASE:
                    CompanyBaseConfigSchema.parse(parsedValue)
                    break
                case DefaultConfigKey.NY_BANNER:
                    BannerConfigSchema.parse(parsedValue)
                    break
                default:
                    // 对于其他key，不进行类型校验
                    break
            }
        } catch (ex) {
            if (ex instanceof SyntaxError) {
                throw new Error(`Invalid JSON format: ${(ex as Error).message}`)
            }
            throw new Error(`Config value does not match expected schema for key '${key}': ${(ex as Error).message}`)
        }
    }
}

export const siteConfigService = new SiteConfigService()
