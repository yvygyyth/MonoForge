// 建表语句
export const fileTableSql = `
    -- =========================================
    -- 块表：file_hashes
    -- 存储每个块的 hash、大小、上传状态
    -- =========================================
    CREATE TABLE IF NOT EXISTS file_hashes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hash TEXT UNIQUE NOT NULL,             -- 块唯一 hash
        size INTEGER NOT NULL,                 -- 块大小
        cite INTEGER NOT NULL DEFAULT 0,       -- 被引用次数
        created_at INTEGER DEFAULT (strftime('%s','now'))
    );

    -- =========================================
    -- 文件表：files
    -- 存储完整文件信息，包括文件名、大小、最终 hash 和块顺序
    -- =========================================
    CREATE TABLE IF NOT EXISTS files (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,                     -- 文件名
        size INTEGER NOT NULL,                  -- 文件总大小
        file_hash TEXT NOT NULL,                -- 文件最终 hash
        file_type TEXT DEFAULT NULL,            -- 文件类型，例如 'mp4', 'jpg'
        chunk_hashs TEXT DEFAULT NULL,            -- JSON 数组: [hash_id1, hash_id2, ...] 记录块顺序
        created_at INTEGER DEFAULT (strftime('%s','now'))
    );
`;

// 索引语句
export const fileIndexSql = `
    -- 索引优化
    CREATE UNIQUE INDEX IF NOT EXISTS idx_file_hashes_hash ON file_hashes(hash);  -- hash 唯一索引
    CREATE INDEX IF NOT EXISTS idx_file_hashes_cite ON file_hashes(cite);         -- 按引用次数查询
    CREATE UNIQUE INDEX IF NOT EXISTS idx_files_file_hash ON files(file_hash);      -- 文件最终 hash 查询
    CREATE INDEX IF NOT EXISTS idx_files_created_at ON files(created_at);           -- 按创建时间查询
`;
