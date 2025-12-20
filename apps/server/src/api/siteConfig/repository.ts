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
     */
    upsertConfigs(configs: SiteConfigInsertRow[]): void {
        const transaction = db.transaction(() => {
            const checkStmt = db.prepare('SELECT COUNT(*) as count FROM site_configs WHERE key = ?')
            const updateStmt = db.prepare(`
                UPDATE site_configs
                SET value = ?, description = ?, form_config = ?, updated_at = strftime('%s','now')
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
                    updateStmt.run(config.value, config.description, config.form_config, config.key)
                } else {
                    insertStmt.run(config.key, config.value, config.description, config.form_config)
                }
            }
        })

        transaction()
    }
}

export const siteConfigRepository = new SiteConfigRepository()
