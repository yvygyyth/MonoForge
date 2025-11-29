import type { Database } from 'better-sqlite3'
import fs from 'fs'
import { DatabasePath } from '@/common/utils/commonPath'
import { DatabaseManager } from '@/common/utils/db'
import { fileTableSql, fileIndexSql } from '@/api/file/sql'
import { userTableSql, userIndexSql } from '@/api/user/sql'
import { permissionTableSql, permissionIndexSql } from '@/api/permission/sql'
import { roleTableSql, roleIndexSql } from '@/api/role/sql'
import { triggerSql } from '@/db/trigger'
import runTransfers from '@/db/transfer'

// 建表 SQL
const tableSql = [fileTableSql, userTableSql, permissionTableSql, roleTableSql, triggerSql].join('\n')

// 索引 SQL
const indexSql = [fileIndexSql, userIndexSql, permissionIndexSql, roleIndexSql].join('\n')

// 创建全局数据库管理器实例
// 如果数据库文件不存在，传入 initSQL 进行初始化
const dbFileExists = fs.existsSync(DatabasePath)
export const dbManager = new DatabaseManager(DatabasePath, dbFileExists ? undefined : tableSql)

/**
 * 初始化数据库
 * 执行顺序：
 * 1. 建表（如果数据库文件不存在，已在创建 dbManager 时完成）
 * 2. 迁移脚本
 * 3. 索引优化
 */
export function initializeDatabase(): Database {
    const db = dbManager.getDB()

    // 检查表是否存在，如果不存在则初始化
    let needsInit = false
    try {
        // 检查 permissions 表是否存在
        db.prepare('SELECT 1 FROM permissions LIMIT 1').get()
    } catch (error) {
        // 表不存在，需要初始化
        needsInit = true
    }

    // 如果数据库文件不存在（刚创建的）或表不存在，需要执行完整的初始化流程
    if (!dbFileExists || needsInit) {
        if (needsInit) {
            // 表不存在，执行建表 SQL
            db.exec(tableSql)
        }
        // 执行迁移脚本（处理新增列、清理重复数据等）
        runTransfers(db)
        // 执行索引优化
        db.exec(indexSql)
    }

    return db
}

// 导出数据库管理器
export { DatabaseManager }

// 启动时初始化数据库（确保迁移和索引已应用）
initializeDatabase()
