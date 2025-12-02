// 数据库操作结果类型
export interface DatabaseResult {
    lastInsertRowid?: number;
    changes?: number;
}

// 文件插入参数类型
export interface FileInsert {
    name: string;
    size: number;
    file_hash: string;
    file_type: string;
    chunk_hashs: string;//JSON数组字符串
}

// 文件块插入参数类型
export interface FileHashInsert {
    hash: string;
    size: number;
}

// 批量检查结果类型
export interface BatchCheckResult {
    // 存在
    existing_hashes: string[];
    // 不存在
    missing_hashes: string[];
}

// 文件流信息
export interface FileStreamInfo {
    filename: string;
    encoding: string;
    mimetype: string;
    size: number;
}

// 注意：ChunkResult 和 FileResult 类型已迁移到 @zjasjs/types
// 请使用 @zjasjs/types 中的 ChunkResult 和 FileResult 类型

