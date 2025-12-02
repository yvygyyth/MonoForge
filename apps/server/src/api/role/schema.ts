import { TableConfig, SQLiteColumnType } from '@/common/utils/db/type'

/**
 * 角色模块数据库配置项
 */
export const roleSchema: TableConfig[] = [
    {
        name: 'roles',
        // 角色表：定义角色
        columns: [
            {
                name: 'id',
                type: SQLiteColumnType.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            {
                name: 'name',
                // 角色名称
                type: SQLiteColumnType.TEXT,
                notNull: true,
            },
            {
                name: 'description',
                // 角色描述
                type: SQLiteColumnType.TEXT,
            },
            {
                name: 'created_at',
                type: SQLiteColumnType.INTEGER,
                default: "(strftime('%s','now'))",
            },
        ],
    },
    {
        name: 'role_permissions',
        // 角色-权限关系表：一个角色拥有多个权限
        columns: [
            {
                name: 'id',
                type: SQLiteColumnType.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            {
                name: 'role_id',
                // 关联 roles.id
                type: SQLiteColumnType.INTEGER,
                notNull: true,
            },
            {
                name: 'permission_id',
                // 关联 permissions.id
                type: SQLiteColumnType.INTEGER,
                notNull: true,
            },
        ],
        foreignKeys: [
            {
                column: 'role_id',
                referencesTable: 'roles',
                referencesColumn: 'id',
                onDelete: 'CASCADE',
            },
            {
                column: 'permission_id',
                referencesTable: 'permissions',
                referencesColumn: 'id',
                onDelete: 'CASCADE',
            },
        ],
        indexes: [
            {
                name: 'idx_role_permissions_role_id',
                table: 'role_permissions',
                columns: ['role_id'],
            },
            {
                name: 'idx_role_permissions_permission_id',
                table: 'role_permissions',
                columns: ['permission_id'],
            },
            {
                name: 'idx_role_permissions_unique',
                table: 'role_permissions',
                columns: ['role_id', 'permission_id'],
                unique: true,
            },
        ],
    },
]

