import { db } from '@/db'
import { QueryBuilder } from '@/common/utils/db/queryBuilder'
import type { DatabaseResult, FileHashInsert, BatchCheckResult } from './type'
import type { FileHash, FileInfo, MergeFileBody } from '@zjasjs/types'

export class FileRepository {
    // 原子化方法：准备SQL语句
    private prepareStatement(sql: string) {
        return db.prepare(sql)
    }

    // 原子化方法：执行更新操作
    private executeUpdate(sql: string, params: any[]): DatabaseResult {
        const stmt = this.prepareStatement(sql)
        const result = stmt.run(...params)
        return {
            lastInsertRowid:
                typeof result.lastInsertRowid === 'bigint' ? Number(result.lastInsertRowid) : result.lastInsertRowid,
            changes: result.changes
        }
    }

    // 原子化方法：事务封装
    private inTransaction<T>(fn: () => T): T {
        const trx = db.transaction(fn)
        return trx()
    }

    // Hash校验接口：检查文件块是否存在
    checkChunkExists(hash: string): boolean {
        const qb = new QueryBuilder<FileHash>(db, 'file_hashes')
        const result = qb.findUnique({ hash })
        return !!result
    }

    // 上传接口：插入文件块hash记录
    insertFileHash(fileHash: FileHashInsert): FileHash | undefined {
        const sql = `
            INSERT INTO file_hashes (hash, size)
            VALUES (?, ?)
            ON CONFLICT(hash) DO UPDATE SET size = excluded.size
            RETURNING id, hash, size, cite, created_at
        `

        const row = db.prepare<[string, number], FileHash>(sql).get(fileHash.hash, fileHash.size)
        return row
    }

    // 上传接口：插入完整文件记录（维护 file_hashes.cite，一致性由事务保证）
    insertFile(file: MergeFileBody, chunk_hashs_str: string): FileInfo | undefined {
        return this.inTransaction(() => {
            // 插入文件记录并返回整行
            const insertSql = `
                INSERT INTO files (name, size, file_hash, file_type, chunk_hashs, access_level)
                VALUES (?, ?, ?, ?, ?, ?)
                RETURNING id, name, size, file_hash, file_type, chunk_hashs, access_level, created_at
            `
            const row = db
                .prepare<[string, number, string, string, string, number], FileInfo>(insertSql)
                .get(file.name, file.size, file.file_hash, file.file_type, chunk_hashs_str, file.access_level)

            // 更新 chunk 引用次数
            const incStmt = this.prepareStatement('UPDATE file_hashes SET cite = cite + 1 WHERE hash = ?')
            for (const hash of file.chunk_hashs) {
                const res = incStmt.run(hash)
                if (res.changes === 0) {
                    throw new Error(`引用的文件块不存在: ${hash}`)
                }
            }

            return row // 返回整个文件对象
        })
    }

    // 合并接口：批量检查多个chunk是否存在
    batchCheckChunks(hashes: string[]): BatchCheckResult {
        if (hashes.length === 0) {
            return {
                existing_hashes: [],
                missing_hashes: []
            }
        }

        const qb = new QueryBuilder<FileHash>(db, 'file_hashes')
        const existingChunks = qb.in('hash', hashes).execute()

        const existingHashes = existingChunks.map((chunk) => chunk.hash)
        const missingHashes = hashes.filter((hash) => !existingHashes.includes(hash))

        return {
            existing_hashes: existingHashes,
            missing_hashes: missingHashes
        }
    }
    // 获取文件块信息
    getFileHashByHash(hash: string): FileHash | null {
        const qb = new QueryBuilder<FileHash>(db, 'file_hashes')
        const result = qb.findUnique({ hash })
        return result ?? null
    }

    // 根据ID获取文件信息
    getFileById(id: number): FileInfo | null {
        const sql = 'SELECT * FROM files WHERE id = ?'
        const stmt = this.prepareStatement(sql)
        const result = stmt.get(id) as FileInfo | undefined
        return result ?? null
    }

    // 根据文件hash获取文件信息
    getFileByHash(fileHash: string): FileInfo | null {
        const sql = 'SELECT * FROM files WHERE file_hash = ?'
        const stmt = this.prepareStatement(sql)
        const result = stmt.get(fileHash) as FileInfo | undefined
        return result ?? null
    }

    // 根据文件hash和访问级别获取文件信息（联合唯一约束查询）
    getFileByHashAndAccessLevel(fileHash: string, accessLevel: number): FileInfo | null {
        const sql = 'SELECT * FROM files WHERE file_hash = ? AND access_level = ?'
        const stmt = this.prepareStatement(sql)
        const result = stmt.get(fileHash, accessLevel) as FileInfo | undefined
        return result ?? null
    }

    // 删除文件记录（维护 file_hashes.cite，一致性由事务保证）
    deleteFileById(id: number): number {
        return this.inTransaction(() => {
            const selectStmt = this.prepareStatement('SELECT * FROM files WHERE id = ?')
            const file = selectStmt.get(id) as FileInfo | undefined
            if (!file) {
                return 0
            }

            // 先删除文件
            const delRes = this.executeUpdate('DELETE FROM files WHERE id = ?', [id])
            const deleted = delRes.changes || 0
            if (!deleted) {
                return 0
            }

            // 解析 chunk_hashs 并为每个块引用 -1（不低于 0）
            let chunkHashes: string[] = []
            try {
                chunkHashes = file.chunk_hashs ? JSON.parse(file.chunk_hashs) : []
                if (!Array.isArray(chunkHashes)) {
                    chunkHashes = []
                }
            } catch {
                chunkHashes = []
            }

            const decStmt = this.prepareStatement(
                'UPDATE file_hashes SET cite = CASE WHEN cite > 0 THEN cite - 1 ELSE 0 END WHERE hash = ?'
            )
            for (const hash of chunkHashes) {
                decStmt.run(hash)
            }

            return deleted
        })
    }

    // 删除文件块记录（仅当 cite = 0 才允许删除）
    deleteFileHashById(id: number): number {
        return this.inTransaction(() => {
            const getStmt = this.prepareStatement('SELECT id, hash, cite FROM file_hashes WHERE id = ?')
            const row = getStmt.get(id) as { id: number; hash: string; cite: number } | undefined
            if (!row) {
                return 0
            }
            if ((row.cite ?? 0) > 0) {
                throw new Error('该文件块仍被引用，无法删除')
            }
            const delRes = this.executeUpdate('DELETE FROM file_hashes WHERE id = ?', [id])
            return delRes.changes || 0
        })
    }

    // 通过hash删除文件块记录（仅当 cite = 0 才允许删除）
    deleteFileHashByHash(hash: string): number {
        return this.inTransaction(() => {
            const getStmt = this.prepareStatement('SELECT id, hash, cite FROM file_hashes WHERE hash = ?')
            const row = getStmt.get(hash) as { id: number; hash: string; cite: number } | undefined
            if (!row) {
                return 0
            }
            if ((row.cite ?? 0) > 0) {
                throw new Error('该文件块仍被引用，无法删除')
            }
            const delRes = this.executeUpdate('DELETE FROM file_hashes WHERE hash = ?', [hash])
            return delRes.changes || 0
        })
    }
}

// 导出单例实例
export const fileRepository = new FileRepository()
