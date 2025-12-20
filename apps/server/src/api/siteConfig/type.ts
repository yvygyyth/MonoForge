import type { CreateSiteConfigRequest } from '@zjasjs/types'

/**
 * 网站配置数据库类型定义
 * 对应数据库表结构
 */

/**
 * 网站配置表数据库类型
 */
export interface SiteConfigDb {
    id: number
    key: string
    value: string // JSON字符串
    description: string | null
    form_config: string // 动态表单配置，JSON字符串（必填）
    created_at: number
    updated_at: number
}

/**
 * 网站配置表插入时的数据类型
 * 用于 INSERT 操作
 * 复用 CreateSiteConfigRequest，但确保 form_config 必填
 */
export type SiteConfigInsertRow = CreateSiteConfigRequest & {
    form_config: string // 动态表单配置，JSON字符串（必填）
}
