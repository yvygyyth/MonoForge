import type { Database } from 'better-sqlite3'
import { DatabasePath } from '@/common/utils/commonPath'
import { createDatabase, initializeDatabase as initDb } from '@/common/utils/db'
import type { DatabaseSchema } from '@/common/utils/db/type'
import { fileSchema } from '@/api/file/schema'
import { userSchema } from '@/api/user/schema'
import { permissionSchema } from '@/api/permission/schema'
import { roleSchema } from '@/api/role/schema'
import { siteConfigSchema } from '@/api/siteConfig/schema'
import { triggerConfigs } from '@/db/trigger'
import runTransfers from '@/db/transfer'

// 组合所有模块的配置项
const databaseSchema: DatabaseSchema = {
    tables: [...fileSchema, ...userSchema, ...permissionSchema, ...roleSchema, ...siteConfigSchema],
    triggers: triggerConfigs
}

// 创建数据库实例
export const db = createDatabase(DatabasePath)

/**
 * 初始化数据库
 * 执行顺序：
 * 1. 使用配置项建表（如果表不存在）
 * 2. 迁移脚本（处理新增列、清理重复数据等）
 * 3. 索引和触发器（由 initializeDatabase 自动处理）
 */
export function initializeDatabase(): Database {
    // 使用配置项初始化数据库（建表、索引、触发器）
    initDb(db, databaseSchema)

    // 执行迁移脚本（处理新增列、清理重复数据等）
    runTransfers(db)

    return db
}

// 启动时初始化数据库（确保迁移和索引已应用）
initializeDatabase()
