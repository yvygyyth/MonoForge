import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

export class DatabaseManager {
    private dbInstance: Database.Database | null = null;
    private dbFilePath: string = '';

    constructor(dbFilePath: string, initSQL?: string) {
        initSQL ?
            this.init(dbFilePath, initSQL) :
            this.tryConnect(dbFilePath);
    }

    private init(dbFilePath: string, initSQL: string): void {
        this.dbFilePath = dbFilePath;
        const dbDir = path.dirname(dbFilePath);
        if (!fs.existsSync(dbDir)) {
            fs.mkdirSync(dbDir, { recursive: true });
        }

        this.dbInstance = new Database(dbFilePath);
        this.dbInstance.pragma('journal_mode = WAL'); // 启用WAL模式提升并发性能[1](@ref)
        this.dbInstance.pragma('foreign_keys = ON'); // 启用外键约束[9,11](@ref)
        this.dbInstance.exec(initSQL);
    }

    getDB(): Database.Database {
        if (!this.dbInstance) {
            throw new Error('Database not initialized. Please call init() first.');
        }
        return this.dbInstance;
    }

    getPath(): string {
        return this.dbFilePath;
    }

    close(): void {
        if (this.dbInstance) {
            this.dbInstance.close();
            this.dbInstance = null;
        }
    }

    tryConnect(dbFilePath: string): boolean {
        try {
            // 检查数据库文件是否存在
            if (!fs.existsSync(dbFilePath)) {
                return false;
            }

            // 尝试连接数据库
            this.dbInstance = new Database(dbFilePath);
            return true;
        } catch (error) {
            return false;
        }
    }
}