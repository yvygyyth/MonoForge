import { TableConfig, SQLiteColumnType } from '@/common/utils/db/type'

/**
 * 网站配置模块数据库配置项
 */
export const siteConfigSchema: TableConfig[] = [
    {
        name: 'site_configs',
        // 网站配置表：存储网站配置项（key-value模式）
        columns: [
            {
                name: 'id',
                type: SQLiteColumnType.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            {
                name: 'key',
                // 配置键名，例如 'siteName', 'version', 'cdnUrl' 等
                type: SQLiteColumnType.TEXT,
                unique: true,
                notNull: true
            },
            {
                name: 'value',
                // 配置值，存储JSON字符串
                type: SQLiteColumnType.TEXT,
                notNull: true
            },
            {
                name: 'description',
                // 配置项描述
                type: SQLiteColumnType.TEXT,
                default: "''"
            },
            {
                name: 'form_config',
                // 动态表单配置，存储JSON字符串，用于后台生成表单
                type: SQLiteColumnType.TEXT,
                notNull: true,
                default: "'[]'" // 默认空数组JSON字符串
            },
            {
                name: 'created_at',
                type: SQLiteColumnType.INTEGER,
                default: "(strftime('%s','now'))"
            },
            {
                name: 'updated_at',
                type: SQLiteColumnType.INTEGER,
                default: "(strftime('%s','now'))"
            }
        ],
        indexes: [
            {
                name: 'idx_site_configs_key',
                table: 'site_configs',
                columns: ['key'],
                unique: true
            }
        ]
    }
]
