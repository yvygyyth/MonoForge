type Logic = "AND" | "OR" | "NOT";
type ConditionFn<T = any> = (qb: QueryBuilder<T>) => QueryBuilder<T>;

export interface PaginatedResult<T> {
    data: T[];
    total: number;
}

export class QueryBuilder<T = any> {
    private selects: string[] = ["*"];
    private fromTable?: string;
    private fromAlias?: string;
    private joinParts: string[] = [];
    private whereParts: string[] = [];
    private params: any[] = [];
    private orderByParts: string[] = [];
    private groupByParts: string[] = [];
    private limitNum?: number;
    private offsetNum?: number;

    constructor(private db: any, private defaultTable: string) {
        this.fromTable = defaultTable;
    }

    // ================== 基本构建 ==================
    select(...fields: string[]): this {
        if (fields.length) this.selects = fields;
        return this;
    }

    from(table: string, alias?: string): this {
        this.fromTable = table;
        this.fromAlias = alias;
        return this;
    }

    join(
        table: string,
        alias: string,
        condition: string,
        type: "INNER" | "LEFT" | "RIGHT" = "INNER"
    ): this {
        this.joinParts.push(`${type} JOIN ${table} ${alias} ON ${condition}`);
        return this;
    }

    // ================== 条件构建 ==================
    where(condition: string, params: any[] = [], logic: Logic = "AND"): this {
        if (!condition) return this;

        if (this.whereParts.length === 0) {
            this.whereParts.push(`(${condition})`);
        } else {
            this.whereParts.push(`${logic} (${condition})`);
        }

        this.params.push(...params);
        return this;
    }

    eq(column: string, value: any, logic: Logic = "AND"): this {
        if (value === undefined || value === null) return this;
        return this.where(`${column} = ?`, [value], logic);
    }

    like(column: string, keyword?: string, logic: Logic = "AND"): this {
        if (!keyword) return this;
        return this.where(`${column} LIKE ?`, [`%${keyword}%`], logic);
    }

    in(column: string, values?: any[], logic: Logic = "AND"): this {
        if (!values?.length) return this;
        const placeholders = values.map(() => "?").join(",");
        return this.where(`${column} IN (${placeholders})`, values, logic);
    }

    group(fn: ConditionFn<T>, logic: Logic = "AND"): this {
        const nested = new QueryBuilder<T>(this.db, this.fromTable ?? this.defaultTable);
        fn(nested);
        if (nested.whereParts.length === 0) return this;

        const groupCondition = nested.whereParts.join(" ");
        this.where(`(${groupCondition})`, nested.params, logic);
        return this;
    }

    timeRange(column: string, start?: any, end?: any, logic: Logic = "AND"): this {
        if (start != null && end != null) return this.where(`${column} BETWEEN ? AND ?`, [start, end], logic);
        if (start != null) return this.where(`${column} >= ?`, [start], logic);
        if (end != null) return this.where(`${column} <= ?`, [end], logic);
        return this;
    }

    // ================== 其他语法 ==================
    orderBy(...clauses: string[]): this {
        this.orderByParts.push(...clauses.filter(Boolean));
        return this;
    }

    groupBy(...fields: string[]): this {
        this.groupByParts.push(...fields.filter(Boolean));
        return this;
    }

    limit(n: number): this { this.limitNum = n; return this; }
    offset(n: number): this { this.offsetNum = n; return this; }

    // ================== SQL 构建 ==================
    private buildSql(includeLimitOffset = true): { sql: string; params: any[] } {
        const from = this.fromTable
            ? `FROM ${this.fromTable}${this.fromAlias ? ` ${this.fromAlias}` : ""}`
            : `FROM ${this.defaultTable}`;

        const joins = this.joinParts.length ? this.joinParts.join(" ") : "";
        const where = this.whereParts.length ? `WHERE ${this.whereParts.join(" ")}` : "";
        const groupBy = this.groupByParts.length ? `GROUP BY ${this.groupByParts.join(", ")}` : "";
        const order = this.orderByParts.length ? `ORDER BY ${this.orderByParts.join(", ")}` : "";
        const limitOffset = includeLimitOffset
            ? `${this.limitNum != null ? `LIMIT ${this.limitNum}` : ""}${this.offsetNum != null ? ` OFFSET ${this.offsetNum}` : ""}`
            : "";

        const sql = `SELECT ${this.selects.join(", ")} ${from} ${joins} ${where} ${groupBy} ${order} ${limitOffset}`.trim();
        return { sql, params: [...this.params] };
    }

    // ================== 执行 ==================
    execute(): T[] {
        const { sql, params } = this.buildSql(true);
        return this.db.prepare(sql).all(...params) as T[];
    }

    paginate(page: number, limit: number, distinctKey: string = "id"): PaginatedResult<T> {
        if (limit === -1) {
            const data = this.execute();
            return { data, total: data.length };
        }

        const from = this.fromTable
            ? `FROM ${this.fromTable}${this.fromAlias ? ` ${this.fromAlias}` : ""}`
            : `FROM ${this.defaultTable}`;

        const joins = this.joinParts.length ? this.joinParts.join(" ") : "";
        const where = this.whereParts.length ? `WHERE ${this.whereParts.join(" ")}` : "";

        // COUNT DISTINCT 避免重复
        const countSql = `SELECT COUNT(DISTINCT ${distinctKey}) AS total ${from} ${joins} ${where}`;
        const total = this.db.prepare(countSql).get(...this.params)?.total ?? 0;

        this.limit(limit).offset((page - 1) * limit);
        const data = this.execute();

        return { data, total };
    }

    findUnique(where: Partial<Record<keyof T, any>>): T | undefined {
        const keys = Object.keys(where) as (keyof T)[];
        if (keys.length === 0) throw new Error("findUnique requires at least one column");

        keys.forEach((col, i) => {
            this.eq(col as string, where[col], i === 0 ? "AND" : "AND");
        });

        this.limit(1);
        return this.execute()[0] ?? undefined;
    }
}
