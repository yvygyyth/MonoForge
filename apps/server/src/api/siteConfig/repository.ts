import type { SiteConfigDb, SiteConfigInsertRow } from '@/api/siteConfig/type'
import type { UpdateSiteConfigRequest } from '@zjasjs/types'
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
     * 将查询结果转换为SiteConfigResponse对象（不包含form_config）
     */
    private mapRowToSiteConfig(row: SiteConfigDb): SiteConfigResponse {
        return {
            id: row.id,
            key: row.key,
            value: row.value,
            description: row.description,
            created_at: row.created_at,
            updated_at: row.updated_at
        }
    }

    /**
     * 将查询结果转换为SiteConfigWithFormResponse对象（包含form_config）
     */
    private mapRowToSiteConfigWithForm(row: SiteConfigDb): SiteConfigWithFormResponse {
        return {
            id: row.id,
            key: row.key,
            value: row.value,
            description: row.description,
            form_config: row.form_config,
            created_at: row.created_at,
            updated_at: row.updated_at
        }
    }

    /**
     * 获取所有配置项
     */
    findAllConfigs(): SiteConfigResponse[] {
        const data = new QueryBuilder<SiteConfigDb>(db, 'site_configs').select('*').orderBy('key ASC').execute()

        return data.map((row) => this.mapRowToSiteConfig(row))
    }

    /**
     * 分页获取配置项（支持搜索和筛选，包含form_config）
     */
    queryConfigsByParams(params: QuerySiteConfigsRequest): PaginatedResult<SiteConfigWithFormResponse> {
        const page = params.page ?? 1
        const limit = params.limit ?? 20

        const qb = new QueryBuilder<SiteConfigDb>(db, 'site_configs')
            .select('*')
            .like('key', params.keyword)
            .like('description', params.keyword, 'OR')
            .orderBy('key ASC')

        const { data, total } = qb.paginate(page, limit, 'id')

        return {
            data: data.map((row) => this.mapRowToSiteConfigWithForm(row)),
            total
        }
    }

    /**
     * 根据ID查找配置项
     */
    findConfigById(id: number): SiteConfigResponse | null {
        const data = new QueryBuilder<SiteConfigDb>(db, 'site_configs')
            .select('*')
            .where('id = ?', [id])
            .limit(1)
            .execute()

        return data.length > 0 ? this.mapRowToSiteConfig(data[0]) : null
    }

    /**
     * 根据key查找配置项
     */
    findConfigByKey(key: string): SiteConfigResponse | null {
        const data = new QueryBuilder<SiteConfigDb>(db, 'site_configs')
            .select('*')
            .where('key = ?', [key])
            .limit(1)
            .execute()

        return data.length > 0 ? this.mapRowToSiteConfig(data[0]) : null
    }

    /**
     * 根据多个key查找配置项
     */
    findConfigsByKeys(keys: string[]): SiteConfigResponse[] {
        if (keys.length === 0) return []

        const placeholders = keys.map(() => '?').join(',')
        const data = new QueryBuilder<SiteConfigDb>(db, 'site_configs')
            .select('*')
            .where(`key IN (${placeholders})`, keys)
            .orderBy('key ASC')
            .execute()

        return data.map((row) => this.mapRowToSiteConfig(row))
    }

    /**
     * 创建配置项
     */
    createConfig(params: SiteConfigInsertRow): SiteConfigResponse {
        const stmt = db.prepare(`
            INSERT INTO site_configs (key, value, description, form_config) 
            VALUES (?, ?, ?, ?)
            RETURNING *
        `)
        const result = stmt.get(
            params.key,
            params.value,
            params.description || null,
            params.form_config
        ) as SiteConfigDb

        return this.mapRowToSiteConfig(result)
    }

    /**
     * 更新配置项（通过ID）
     * 后台只能修改value字段
     */
    updateConfig(params: UpdateSiteConfigRequest): SiteConfigResponse {
        const stmt = db.prepare(`
            UPDATE site_configs
            SET value = ?, updated_at = strftime('%s','now')
            WHERE id = ?
            RETURNING *
        `)
        const result = stmt.get(params.value, params.id) as SiteConfigDb

        return this.mapRowToSiteConfig(result)
    }

    /**
     * 更新配置项（通过key）
     * 后台只能修改value字段
     */
    updateConfigByKey(params: UpdateSiteConfigByKeyRequest): SiteConfigResponse {
        const stmt = db.prepare(`
            UPDATE site_configs
            SET value = ?, updated_at = strftime('%s','now')
            WHERE key = ?
            RETURNING *
        `)
        const result = stmt.get(params.value, params.key) as SiteConfigDb

        return this.mapRowToSiteConfig(result)
    }

    /**
     * 删除配置项
     */
    deleteConfig(id: number): boolean {
        const stmt = db.prepare(`DELETE FROM site_configs WHERE id = ?`)
        const result = stmt.run(id)
        return result.changes > 0
    }

    /**
     * 根据key删除配置项
     */
    deleteConfigByKey(key: string): boolean {
        const stmt = db.prepare(`DELETE FROM site_configs WHERE key = ?`)
        const result = stmt.run(key)
        return result.changes > 0
    }

    /**
     * 检查key是否存在
     */
    keyExists(key: string): boolean {
        const stmt = db.prepare('SELECT COUNT(*) as count FROM site_configs WHERE key = ?')
        const result = stmt.get(key) as { count: number }
        return result.count > 0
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
                    updateStmt.run(config.value, config.description || null, config.form_config, config.key)
                } else {
                    insertStmt.run(config.key, config.value, config.description || null, config.form_config)
                }
            }
        })

        transaction()
    }
}

export const siteConfigRepository = new SiteConfigRepository()
