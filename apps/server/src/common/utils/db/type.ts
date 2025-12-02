/**
 * ============================
 * SQLite 列类型
 * ============================
 * SQLite 的列类型比较灵活，这里定义常用类型
 */
export enum SQLiteColumnType {
    TEXT = 'TEXT', // 文本类型
    INTEGER = 'INTEGER', // 整数类型
    REAL = 'REAL', // 浮点数类型
    BLOB = 'BLOB' // 二进制类型
}

/**
 * ============================
 * 列约束（可选属性）
 * ============================
 * 用于在 ColumnConfig 中定义额外约束
 */
export enum SQLiteColumnConstraint {
    PRIMARY_KEY = 'PRIMARY KEY', // 主键
    UNIQUE = 'UNIQUE', // 唯一约束
    NOT_NULL = 'NOT NULL' // 非空约束
}

/**
 * ============================
 * 列配置
 * ============================
 */
export interface ColumnConfig {
    name: string // 列名
    type: SQLiteColumnType // 列类型
    primaryKey?: boolean // 是否为主键
    autoIncrement?: boolean // 是否自增（仅对 INTEGER PRIMARY KEY 有效）
    unique?: boolean // 是否唯一
    notNull?: boolean // 是否非空
    default?: string | number // 默认值
}

/**
 * ============================
 * 索引配置
 * ============================
 */
export interface IndexConfig {
    name: string // 索引名
    table: string // 所属表名
    columns: string[] // 列名数组（复合索引时有多个列）
    unique?: boolean // 是否唯一索引
}

/**
 * ============================
 * 外键约束配置
 * ============================
 */
export interface ForeignKeyConfig {
    column: string // 当前表的列名
    referencesTable: string // 关联的表名
    referencesColumn: string // 关联的列名
    onDelete?: 'CASCADE' | 'SET NULL' | 'RESTRICT' | 'NO ACTION' // 删除时动作
    onUpdate?: 'CASCADE' | 'SET NULL' | 'RESTRICT' | 'NO ACTION' // 更新时动作
}

/**
 * ============================
 * 触发器事件类型
 * ============================
 */
export enum TriggerEvent {
    INSERT = 'INSERT', // 插入事件
    UPDATE = 'UPDATE', // 更新事件
    DELETE = 'DELETE' // 删除事件
}

/**
 * ============================
 * 触发器执行时机
 * ============================
 */
export enum TriggerTiming {
    BEFORE = 'BEFORE', // 触发操作前
    AFTER = 'AFTER', // 触发操作后
    INSTEAD_OF = 'INSTEAD OF' // 替代触发（一般用于视图）
}

/**
 * ============================
 * 触发器配置
 * ============================
 */
export interface TriggerConfig {
    name: string // 触发器名
    timing: TriggerTiming // 执行时机
    event: TriggerEvent // 触发事件类型
    tableName?: string // 所属表（表级触发器）
    when?: string // 可选条件表达式 (WHEN)
    statements: string | string[] // 执行语句
    autoTimestamp?: boolean // 是否自动维护 created_at / updated_at
}

/**
 * ============================
 * CHECK 约束配置
 * ============================
 */
export interface CheckConstraint {
    expression: string // CHECK 约束表达式，例如: "id IS NULL OR id != parent_id"
}

/**
 * ============================
 * 表配置
 * ============================
 */
export interface TableConfig {
    name: string // 表名
    columns: ColumnConfig[] // 列配置
    indexes?: IndexConfig[] // 表索引
    triggers?: TriggerConfig[] // 表级触发器
    foreignKeys?: ForeignKeyConfig[] // 外键约束
    checks?: CheckConstraint[] // CHECK 约束
}

/**
 * ============================
 * 数据库整体配置对象
 * ============================
 */
export interface DatabaseSchema {
    tables?: TableConfig[] // 表数组
    indexes?: IndexConfig[] // 全局索引（可选）
    triggers?: TriggerConfig[] // 全局触发器（系统级触发器）
}
