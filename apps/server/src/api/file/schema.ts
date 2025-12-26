import { TableConfig, SQLiteColumnType } from '@/common/utils/db/type'
import { AccessLevel } from '@zjasjs/types'
/**
 * 文件模块数据库配置项
 */
export const fileSchema: TableConfig[] = [
    {
        name: 'file_hashes',
        // 块表：存储每个块的 hash、大小、上传状态
        columns: [
            {
                name: 'id',
                type: SQLiteColumnType.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            {
                name: 'hash',
                // 块唯一 hash
                type: SQLiteColumnType.TEXT,
                unique: true,
                notNull: true
            },
            {
                name: 'size',
                // 块大小
                type: SQLiteColumnType.INTEGER,
                notNull: true
            },
            {
                name: 'cite',
                // 被引用次数
                type: SQLiteColumnType.INTEGER,
                notNull: true,
                default: 0
            },
            {
                name: 'created_at',
                type: SQLiteColumnType.INTEGER,
                default: "(strftime('%s','now'))"
            }
        ],
        indexes: [
            {
                name: 'idx_file_hashes_hash',
                table: 'file_hashes',
                columns: ['hash'],
                unique: true
            },
            {
                name: 'idx_file_hashes_cite',
                table: 'file_hashes',
                columns: ['cite']
            }
        ]
    },
    {
        name: 'files',
        // 文件表：存储完整文件信息，包括文件名、大小、最终 hash 和块顺序
        columns: [
            {
                name: 'id',
                type: SQLiteColumnType.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            {
                name: 'name',
                // 文件名
                type: SQLiteColumnType.TEXT,
                notNull: true
            },
            {
                name: 'size',
                // 文件总大小
                type: SQLiteColumnType.INTEGER,
                notNull: true
            },
            {
                name: 'file_hash',
                // 文件最终 hash
                type: SQLiteColumnType.TEXT,
                notNull: true
            },
            {
                name: 'file_type',
                // 文件类型，例如 'mp4', 'jpg'
                type: SQLiteColumnType.TEXT
            },
            {
                name: 'chunk_hashs',
                // JSON 数组: [hash_id1, hash_id2, ...] 记录块顺序
                type: SQLiteColumnType.TEXT
            },
            {
                name: 'access_level',
                // 访问级别
                type: SQLiteColumnType.INTEGER,
                notNull: true,
                default: AccessLevel.PROTECTED
            },
            {
                name: 'created_at',
                type: SQLiteColumnType.INTEGER,
                default: "(strftime('%s','now'))"
            }
        ],
        indexes: [
            {
                name: 'idx_files_file_hash_access_level',
                table: 'files',
                columns: ['file_hash', 'access_level'],
                unique: true
            },
            {
                name: 'idx_files_created_at',
                table: 'files',
                columns: ['created_at']
            }
        ]
    }
]
