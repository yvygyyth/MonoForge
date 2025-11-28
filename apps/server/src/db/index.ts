import type { Database } from "better-sqlite3";
import { DatabasePath } from "@/common/utils/commonPath";
import { DatabaseManager } from "@/common/utils/db";
import { fileTableSql, fileIndexSql } from "@/api/file/sql";
import { userTableSql, userIndexSql } from "@/api/user/sql";
import { permissionTableSql, permissionIndexSql } from "@/api/permission/sql";
import { roleTableSql, roleIndexSql } from "@/api/role/sql";
import { triggerSql } from "@/db/trigger";
import runTransfers from "@/db/transfer";

// 建表 SQL
const tableSql = [
    fileTableSql,
    userTableSql,
    permissionTableSql,
    roleTableSql,
    triggerSql,
].join("\n");

// 索引 SQL
const indexSql = [
    fileIndexSql,
    userIndexSql,
    permissionIndexSql,
    roleIndexSql,
].join("\n");

/**
 * 初始化数据库
 * 执行顺序：
 * 1. 建表
 * 2. 迁移脚本
 * 3. 索引优化
 */
export function initializeDatabase(): Database {
    // 1. 连接数据库并执行建表 SQL
    const manager = new DatabaseManager(DatabasePath, tableSql);
    const db = manager.getDB();

    // 2. 执行迁移脚本（处理新增列、清理重复数据等）
    runTransfers(db);

    // 3. 执行索引优化
    db.exec(indexSql);

    return db;
}

// 创建全局数据库管理器实例
export const dbManager = new DatabaseManager(DatabasePath);

// 导出数据库管理器
export { DatabaseManager };

initializeDatabase()