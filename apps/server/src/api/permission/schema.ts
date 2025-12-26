import { TableConfig, SQLiteColumnType } from '@/common/utils/db/type'
import { Enabled, AccessLevel } from '@zjasjs/types'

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
                name: 'code',
                // 权限编码，用户自定义的唯一标识，用于前后端权限匹配（不受数据库重建影响）
                type: SQLiteColumnType.TEXT,
                notNull: true,
                unique: true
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
                name: 'pid',
                // 父权限ID，用于构建树状结构
                type: SQLiteColumnType.INTEGER
            },
            {
                name: 'sort',
                // 排序字段，用于拖拽排序（支持小数，便于插入到任意位置）
                type: SQLiteColumnType.REAL,
                notNull: true,
                default: 0
            },
            {
                name: 'enabled',
                // 是否启用
                type: SQLiteColumnType.INTEGER,
                notNull: true,
                default: Enabled.ENABLED
            },
            {
                name: 'access_level',
                // 访问级别
                type: SQLiteColumnType.INTEGER,
                notNull: true,
                default: AccessLevel.PRIVATE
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
                expression: 'id IS NULL OR id != pid'
            }
        ],
        indexes: [
            {
                name: 'idx_permissions_pid',
                table: 'permissions',
                columns: ['pid']
            },
            {
                name: 'idx_permissions_type',
                table: 'permissions',
                columns: ['type']
            },
            {
                name: 'idx_permissions_sort',
                table: 'permissions',
                columns: ['pid', 'sort']
            },
            {
                name: 'idx_permissions_code',
                table: 'permissions',
                columns: ['code'],
                unique: true
            }
        ]
    }
]
