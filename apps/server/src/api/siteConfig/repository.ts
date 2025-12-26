import type { SiteConfigDb, SiteConfigInsertRow } from '@/api/siteConfig/type'
import type {
    SiteConfigResponse,
    SiteConfigWithFormResponse,
    QuerySiteConfigsRequest,
    UpdateSiteConfigByKeyRequest
} from '@zjasjs/types'
import { QueryBuilder, type PaginatedResult } from '@/common/utils/db/queryBuilder'
import { db } from '@/db'

export class SiteConfigRepository {
    /**
     * 获取所有配置项
     */
    findAllConfigs(): SiteConfigResponse[] {
        return new QueryBuilder<SiteConfigResponse>(db, 'site_configs')
            .select('id', 'key', 'value')
            .orderBy('key ASC')
            .execute()
    }

    /**
     * 根据 key 获取配置项（包含完整信息）
     */
    getConfigByKey(key: string): SiteConfigDb | null {
        const stmt = db.prepare('SELECT * FROM site_configs WHERE key = ?')
        const result = stmt.get(key) as SiteConfigDb | undefined
        return result || null
    }

    /**
     * 分页获取配置项（支持搜索和筛选，包含form_config）
     */
    queryConfigsByParams(params: QuerySiteConfigsRequest): PaginatedResult<SiteConfigWithFormResponse> {
        const page = params.page ?? 1
        const limit = params.limit ?? 20

        const qb = new QueryBuilder<SiteConfigWithFormResponse>(db, 'site_configs')
            .select('id', 'key', 'value', 'description', 'form_config', 'created_at', 'updated_at')
            .like('key', params.keyword)
            .like('description', params.keyword, 'OR')
            .orderBy('key ASC')

        const { data, total } = qb.paginate(page, limit, 'id')

        return {
            data,
            total
        }
    }

    /**
     * 更新配置项（通过key）
     * 后台只能修改value字段
     */
    updateConfigByKey(params: UpdateSiteConfigByKeyRequest): void {
        const stmt = db.prepare(`
            UPDATE site_configs
            SET value = ?, updated_at = strftime('%s','now')
            WHERE key = ?
        `)
        stmt.run(params.value, params.key)
    }

    /**
     * 批量创建或更新配置项（如果key存在则更新，不存在则创建）
     * @param configs 配置项列表
     * @param updateValue 是否更新 value 字段（默认 false，只更新 description 和 form_config）
     */
    upsertConfigs(configs: SiteConfigInsertRow[], updateValue: boolean = false): void {
        const transaction = db.transaction(() => {
            const checkStmt = db.prepare('SELECT COUNT(*) as count FROM site_configs WHERE key = ?')
            const updateStmt = updateValue
                ? db.prepare(`
                    UPDATE site_configs
                    SET value = ?, description = ?, form_config = ?, updated_at = strftime('%s','now')
                    WHERE key = ?
                `)
                : db.prepare(`
                    UPDATE site_configs
                    SET description = ?, form_config = ?, updated_at = strftime('%s','now')
                    WHERE key = ?
                `)
            const insertStmt = db.prepare(`
                INSERT INTO site_configs (key, value, description, form_config)
                VALUES (?, ?, ?, ?)
            `)

            for (const config of configs) {
                const result = checkStmt.get(config.key) as { count: number }
                const exists = result.count > 0

                if (exists) {
                    // 配置项已存在
                    if (updateValue) {
                        // 更新所有字段（包括 value）
                        updateStmt.run(config.value, config.description, config.form_config, config.key)
                    } else {
                        // 只更新 description 和 form_config，保留已存在的 value
                        updateStmt.run(config.description, config.form_config, config.key)
                    }
                } else {
                    // 配置项不存在：创建新配置项
                    insertStmt.run(config.key, config.value, config.description, config.form_config)
                }
            }
        })

        transaction()
    }
}

export const siteConfigRepository = new SiteConfigRepository()
