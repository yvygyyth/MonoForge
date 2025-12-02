import { TableConfig, SQLiteColumnType } from '@/common/utils/db/type'

/**
 * 权限模块数据库配置项
 */
export const permissionSchema: TableConfig[] = [
    {
        name: 'permissions',
        // 权限表：树状结构
        columns: [
            {
                name: 'id',
                type: SQLiteColumnType.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            {
                name: 'name',
                // 权限名称
                type: SQLiteColumnType.TEXT,
                notNull: true
            },
            {
                name: 'type',
                // 权限类型
                type: SQLiteColumnType.INTEGER,
                notNull: true,
                default: 2
            },
            {
                name: 'meta',
                // JSON格式，存储method和route等扩展信息
                type: SQLiteColumnType.TEXT
            },
            {
                name: 'parent_id',
                // 父权限ID，用于构建树状结构
                type: SQLiteColumnType.INTEGER
            },
            {
                name: 'access_level',
                // 访问级别
                type: SQLiteColumnType.INTEGER,
                notNull: true,
                default: 1
            },
            {
                name: 'allowed_access_levels',
                // 允许的访问级别位掩码，默认7(111)=全部允许
                type: SQLiteColumnType.INTEGER,
                notNull: true,
                default: 7
            },
            {
                name: 'created_at',
                type: SQLiteColumnType.INTEGER,
                default: "(strftime('%s','now'))"
            }
        ],
        checks: [
            {
                expression: 'id IS NULL OR id != parent_id'
            }
        ],
        indexes: [
            {
                name: 'idx_permissions_parent_id',
                table: 'permissions',
                columns: ['parent_id']
            },
            {
                name: 'idx_permissions_type',
                table: 'permissions',
                columns: ['type']
            }
        ]
    }
]
