
export type * from "./model";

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

// ====================
// 客户端返回结果类型
// ====================

// 文件块返回结果（用于上传块成功后返回）
export interface ChunkResultDTO {
    id: number;                     // 文件块ID
    size: number;                   // 文件块大小
    created_at: number;             // 创建时间戳
}

// 文件返回结果（用于上传文件成功后返回）
export interface FileResultDTO {
    id: number;                // 文件ID
    name: string;                   // 文件名
    size: number;                   // 文件大小
    file_type: string;              // 文件类型
    file_url: string;                // 文件URL
    created_at: number;             // 创建时间戳
}

