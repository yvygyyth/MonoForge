import { z } from 'zod'
import { FileAccessLevel } from './enums'

/**
 * 后端返回给前端的 Zod Schema 和类型定义
 * 这些 Schema 用于生成 OpenAPI 文档，类型通过 z.infer 从 Schema 生成
 */

// 文件块返回结果 Schema（用于上传块成功后返回）
export const ChunkResultSchema = z.object({
    id: z.number(),
    size: z.number(),
    created_at: z.number()
})

// 文件返回结果 Schema（用于上传文件成功后返回）
export const FileResultSchema = z.object({
    id: z.number(),
    name: z.string(),
    size: z.number(),
    file_type: z.string(),
    file_url: z.string(),
    created_at: z.number()
})

// 文件信息 Schema（数据库结构）
export const FileInfoSchema = z.object({
    id: z.number(),
    name: z.string(),
    size: z.number(),
    file_hash: z.string(), // 完整文件的hash值（由所有块hash计算得出）
    file_type: z.string(),
    chunk_hashs: z.string(), // JSON字符串，包含所有文件块的hash数组
    access_level: z.nativeEnum(FileAccessLevel), // 访问级别
    created_at: z.number()
})

// 文件块信息 Schema（数据库结构）
export const FileHashSchema = z.object({
    id: z.number(),
    hash: z.string(), // 单个文件块的hash值（实际存储在磁盘上的文件名）
    size: z.number(), // 单个文件块的大小
    cite: z.number(), // 引用计数，表示有多少个文件使用了这个块
    created_at: z.number()
})

// 从 Schema 推断类型
export type ChunkResult = z.infer<typeof ChunkResultSchema>
export type FileResult = z.infer<typeof FileResultSchema>
export type FileInfo = z.infer<typeof FileInfoSchema>
export type FileHash = z.infer<typeof FileHashSchema>
