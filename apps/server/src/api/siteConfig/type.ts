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
    description: string
    form_config: string // 动态表单配置，JSON字符串（必填）
    created_at: number
    updated_at: number
}

/**
 * 网站配置表插入时的数据类型
 * 用于 INSERT 操作（服务端内部使用）
 */
export interface SiteConfigInsertRow {
    key: string
    value: string // JSON字符串
    description: string
    form_config: string // 动态表单配置，JSON字符串（必填）
}
