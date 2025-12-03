import { TableConfig, SQLiteColumnType } from '@/common/utils/db/type'

/**
 * 用户模块数据库配置项
 */
export const userSchema: TableConfig[] = [
    {
        name: 'accounts',
        // 用户账户表：存储账号信息
        columns: [
            {
                name: 'id',
                type: SQLiteColumnType.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            {
                name: 'uuid',
                // 用户唯一标识
                type: SQLiteColumnType.TEXT,
                unique: true,
                notNull: true
            },
            {
                name: 'account',
                // 账户名
                type: SQLiteColumnType.TEXT,
                unique: true,
                notNull: true
            },
            {
                name: 'is_enabled',
                type: SQLiteColumnType.INTEGER,
                default: 1,
                notNull: true
            },
            {
                name: 'created_at',
                type: SQLiteColumnType.INTEGER,
                default: "(strftime('%s','now'))"
            }
        ],
        indexes: [
            {
                name: 'idx_accounts_account_unique',
                table: 'accounts',
                columns: ['account'],
                unique: true
            },
            {
                name: 'idx_accounts_uuid_unique',
                table: 'accounts',
                columns: ['uuid'],
                unique: true
            }
        ]
    },
    {
        name: 'user_info',
        // 用户信息表：存储密码、登录相关信息
        columns: [
            {
                name: 'id',
                type: SQLiteColumnType.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            {
                name: 'user_id',
                // 关联 accounts.id
                type: SQLiteColumnType.INTEGER,
                notNull: true
            },
            {
                name: 'password_hash',
                // 密码哈希值
                type: SQLiteColumnType.TEXT,
                notNull: true
            },
            {
                name: 'nickname',
                // 昵称
                type: SQLiteColumnType.TEXT
            },
            {
                name: 'last_login',
                // 最后登录时间戳
                type: SQLiteColumnType.INTEGER
            },
            {
                name: 'created_at',
                type: SQLiteColumnType.INTEGER,
                default: "(strftime('%s','now'))"
            }
        ],
        foreignKeys: [
            {
                column: 'user_id',
                referencesTable: 'accounts',
                referencesColumn: 'id',
                onDelete: 'CASCADE'
            }
        ],
        indexes: [
            {
                name: 'idx_user_info_user_id',
                table: 'user_info',
                columns: ['user_id']
            },
            {
                name: 'idx_user_info_last_login',
                table: 'user_info',
                columns: ['last_login']
            }
        ]
    },
    {
        name: 'user_roles',
        // 用户-角色关系表：一个用户可分配多个角色
        columns: [
            {
                name: 'id',
                type: SQLiteColumnType.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            {
                name: 'user_id',
                // 关联 accounts.id
                type: SQLiteColumnType.INTEGER,
                notNull: true
            },
            {
                name: 'role_id',
                // 关联 roles.id
                type: SQLiteColumnType.INTEGER,
                notNull: true
            }
        ],
        foreignKeys: [
            {
                column: 'user_id',
                referencesTable: 'accounts',
                referencesColumn: 'id',
                onDelete: 'CASCADE'
            },
            {
                column: 'role_id',
                referencesTable: 'roles',
                referencesColumn: 'id',
                onDelete: 'CASCADE'
            }
        ],
        indexes: [
            {
                name: 'idx_user_roles_user_id',
                table: 'user_roles',
                columns: ['user_id']
            },
            {
                name: 'idx_user_roles_role_id',
                table: 'user_roles',
                columns: ['role_id']
            },
            {
                name: 'idx_user_roles_unique',
                table: 'user_roles',
                columns: ['user_id', 'role_id'],
                unique: true
            }
        ]
    }
]
