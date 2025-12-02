import Database from 'better-sqlite3'
import fs from 'fs'
import path from 'path'

/**
 * 创建或打开数据库文件
 * @param dbPath 数据库文件路径
 * @returns better-sqlite3 Database 实例
 */
export function createDatabase(dbPath: string): Database.Database {
    const dir = path.dirname(dbPath)

    // 确保目录存在
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
    }

    // 数据库文件是否存在（可以返回给调用者做判断）
    const dbExists = fs.existsSync(dbPath)

    // 打开数据库，如果文件不存在会自动创建
    const db = new Database(dbPath)

    // SQLite 基础设置
    db.pragma('journal_mode = WAL')
    db.pragma('foreign_keys = ON')

    console.log(dbExists ? '数据库已存在' : '数据库新建完成')

    return db
}

// 使用示例
// const dbPath = path.resolve(__dirname, '../data/dev.db')
// const db = createDatabase(dbPath)
