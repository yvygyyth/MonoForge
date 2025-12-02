import Database from 'better-sqlite3'
import {
    DatabaseSchema,
    TableConfig,
    IndexConfig,
    TriggerConfig,
    ColumnConfig,
    ForeignKeyConfig,
    SQLiteColumnType
} from './type'

/**
 * 初始化数据库（增量列 + 索引 + 触发器）
 * @param db 已打开的 better-sqlite3 数据库对象
 * @param schema 数据库配置对象
 */
export function initializeDatabase(db: Database.Database, schema: DatabaseSchema): void {
    if (!schema.tables) return

    for (const table of schema.tables) {
        // --- 1. 创建表（只包含主键列和必需列） ---
        if (!db.prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name=?`).get(table.name)) {
            const columnDefs = table.columns.map((col) => {
                const parts = [`${col.name} ${col.type}`]
                if (col.primaryKey) {
                    parts.push('PRIMARY KEY')
                    if (col.autoIncrement && col.type === SQLiteColumnType.INTEGER) {
                        parts.push('AUTOINCREMENT')
                    }
                }
                if (col.unique) parts.push('UNIQUE')
                if (col.notNull) parts.push('NOT NULL')
                if (col.default !== undefined) parts.push(`DEFAULT ${col.default}`)
                return parts.join(' ')
            })

            // 外键约束
            if (table.foreignKeys) {
                for (const fk of table.foreignKeys) {
                    const fkStr =
                        `FOREIGN KEY (${fk.column}) REFERENCES ${fk.referencesTable}(${fk.referencesColumn})` +
                        (fk.onDelete ? ` ON DELETE ${fk.onDelete}` : '') +
                        (fk.onUpdate ? ` ON UPDATE ${fk.onUpdate}` : '')
                    columnDefs.push(fkStr)
                }
            }

            // CHECK 约束
            if (table.checks) {
                for (const check of table.checks) {
                    columnDefs.push(`CHECK (${check.expression})`)
                }
            }

            const createTableSql = `CREATE TABLE ${table.name} (\n  ${columnDefs.join(',\n  ')}\n);`
            db.exec(createTableSql)
        }

        // --- 2. 增量添加缺失列 ---
        const existingColumns = (db.prepare(`PRAGMA table_info(${table.name})`).all() as Array<{ name: string }>).map(
            (c) => c.name
        )
        for (const col of table.columns) {
            if (!existingColumns.includes(col.name)) {
                const sql =
                    `ALTER TABLE ${table.name} ADD COLUMN ${col.name} ${col.type}` +
                    (col.notNull ? ' NOT NULL' : '') +
                    (col.default !== undefined ? ` DEFAULT ${col.default}` : '') +
                    ';'
                db.exec(sql)
            }
        }

        // --- 3. 创建表级索引 ---
        if (table.indexes) {
            for (const idx of table.indexes) {
                const unique = idx.unique ? 'UNIQUE ' : ''
                const indexSql = `CREATE ${unique}INDEX IF NOT EXISTS ${idx.name} ON ${idx.table}(${idx.columns.join(', ')});`
                db.exec(indexSql)
            }
        }

        // --- 4. 创建表级触发器 ---
        if (table.triggers) {
            for (const trigger of table.triggers) {
                const statements = Array.isArray(trigger.statements)
                    ? trigger.statements.join('\n')
                    : trigger.statements
                const createTriggerSql = `
          CREATE TRIGGER IF NOT EXISTS ${trigger.name}
          ${trigger.timing} ${trigger.event} ON ${table.name}
          FOR EACH ROW
          ${trigger.when ? `WHEN ${trigger.when}` : ''}
          BEGIN
            ${statements}
          END;
        `
                db.exec(createTriggerSql)
            }
        }
    }

    // --- 5. 创建全局触发器（如果有） ---
    if (schema.triggers) {
        for (const trigger of schema.triggers) {
            const statements = Array.isArray(trigger.statements) ? trigger.statements.join('\n') : trigger.statements
            if (!trigger.tableName) {
                throw new Error(`全局触发器必须指定 tableName`)
            }
            const createTriggerSql = `
        CREATE TRIGGER IF NOT EXISTS ${trigger.name}
        ${trigger.timing} ${trigger.event} ON ${trigger.tableName}
        FOR EACH ROW
        ${trigger.when ? `WHEN ${trigger.when}` : ''}
        BEGIN
          ${statements}
        END;
      `
            db.exec(createTriggerSql)
        }
    }
}
