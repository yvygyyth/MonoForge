export class InsertBuilder<T = any> {
    private table: string
    private columns: string[] = []
    private values: any[] = []

    constructor(
        private db: any,
        table: string
    ) {
        this.table = table
    }

    // 设置要插入的列和值
    set(data: Partial<T>): this {
        this.columns = Object.keys(data)
        this.values = Object.values(data)
        return this
    }

    // 构建 SQL
    private buildSql(): { sql: string; params: any[] } {
        const sql = `INSERT INTO ${this.table} (${this.columns.join(',')}) VALUES (${this.columns.map(() => '?').join(',')})`
        return { sql, params: this.values }
    }

    // 执行插入
    execute(): number {
        const { sql, params } = this.buildSql()
        const info = this.db.prepare(sql).run(...params)
        return info.lastInsertRowid as number
    }

    // 可选：批量插入
    batch(dataArray: Partial<T>[]): number[] {
        return dataArray.map((data) => this.set(data).execute())
    }
}
