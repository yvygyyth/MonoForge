import { TableConfig, SQLiteColumnType } from '@/common/utils/db/type'

/**
 * 用户模块数据库配置项
 */
export const userSchema: TableConfig[] = [
    {
        name: 'users',
        // 用户基础表：存储账号及联系方式
        columns: [
            {
                name: 'id',
                type: SQLiteColumnType.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            {
                name: 'account',
                type: SQLiteColumnType.TEXT,
                unique: true,
                notNull: true
            },
            {
                name: 'email',
                type: SQLiteColumnType.TEXT
            },
            {
                name: 'phone',
                type: SQLiteColumnType.TEXT
            },
            {
                name: 'is_enabled',
                type: SQLiteColumnType.INTEGER,
                notNull: true,
                default: 1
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
                name: 'idx_users_account_unique',
                table: 'users',
                columns: ['account'],
                unique: true
            },
            {
                name: 'idx_users_email',
                table: 'users',
                columns: ['email']
            },
            {
                name: 'idx_users_phone',
                table: 'users',
                columns: ['phone']
            }
        ]
    },
    {
        name: 'auth_credentials',
        // 认证表：存储密码、登录信息
        columns: [
            {
                name: 'user_id',
                // 关联 users.id
                type: SQLiteColumnType.INTEGER,
                notNull: true,
                primaryKey: true
            },
            {
                name: 'password_hash',
                // 密码哈希值
                type: SQLiteColumnType.TEXT,
                notNull: true
            },
            {
                name: 'updated_at',
                type: SQLiteColumnType.INTEGER,
                default: "(strftime('%s','now'))"
            }
        ],
        foreignKeys: [
            {
                column: 'user_id',
                referencesTable: 'users',
                referencesColumn: 'id',
                onDelete: 'CASCADE'
            }
        ]
    },
    {
        name: 'user_info',
        // 用户资料表
        columns: [
            {
                name: 'user_id',
                // 关联 users.id
                type: SQLiteColumnType.INTEGER,
                notNull: true,
                primaryKey: true
            },
            {
                name: 'nickname',
                // 昵称
                type: SQLiteColumnType.TEXT,
                notNull: true
            },
            {
                name: 'updated_at',
                type: SQLiteColumnType.INTEGER,
                default: "(strftime('%s','now'))"
            }
        ],
        foreignKeys: [
            {
                column: 'user_id',
                referencesTable: 'users',
                referencesColumn: 'id',
                onDelete: 'CASCADE'
            }
        ],
        indexes: []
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
                // 关联 users.id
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
                referencesTable: 'users',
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
