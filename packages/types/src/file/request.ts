import { z } from 'zod'
import { idParamSchema } from '../common'
import { FileAccessLevel } from './enums'
/**
 * 前端入参的 Zod Schema 和类型
 * 用于验证客户端发送的请求数据
 */

// 文件模块常量
export const X_FILE_HASH_HEADER = 'x-file-hash'

// 检查文件块是否存在请求 Schema（通过 hash）
export const CheckChunkRequestSchema = z.object({
    params: z.object({
        hash: z.string().min(1, 'hash不能为空')
    })
})

// 检查文件块是否存在路由验证 Schema（用于 GET /chunk/:hash）
export const CheckChunkRouteSchema = CheckChunkRequestSchema

// 获取文件信息请求 Schema（通过 id）
export const GetFileRequestSchema = z.object({
    params: z.object({
        id: idParamSchema
    })
})

// 获取文件信息路由验证 Schema（用于 GET /info/:id）
export const GetFileRouteSchema = GetFileRequestSchema

// 下载文件请求 Schema（通过 id）
export const DownloadFileRequestSchema = z.object({
    params: z.object({
        id: idParamSchema
    })
})

// 下载文件路由验证 Schema（用于 GET /download/:id）
export const DownloadFileRouteSchema = DownloadFileRequestSchema

// 上传文件请求 Schema
export const UploadFileRequestSchema = z.object({
    body: z.object({
        name: z.string().optional(), // 可选，表示上传完成后写入 files 表
        access_level: z.nativeEnum(FileAccessLevel).default(FileAccessLevel.PROTECTED)
    }),
    headers: z.object({
        // 可选的文件hash，用于预校验和秒传
        // - 如果是小文件：这是完整文件的hash
        // - 如果是大文件分块：这是单个块的hash
        [X_FILE_HASH_HEADER]: z.string().min(1).optional(),
        'content-type': z.string().includes('multipart/form-data')
    })
})

// 上传文件路由验证 Schema（用于 POST /upload）
export const UploadFileRouteSchema = UploadFileRequestSchema.pick({ headers: true })

// 合并文件请求 Schema（大文件上传完成后调用）
export const MergeFileRequestSchema = z.object({
    body: z.object({
        file_hash: z.string().min(1, '文件hash不能为空'), // 完整文件的hash值（由chunk_hashs数组计算得出）
        name: z.string().min(1, '文件名不能为空'), // 文件名
        size: z.number().min(1, '文件大小必须大于0'), // 完整文件的总大小
        file_type: z.string(), // 文件类型/扩展名
        chunk_hashs: z
            .array(z.string().min(1, '块hash不能为空'))
            .min(1, '必须提供至少一个块hash')
            .refine((arr) => arr.every((v) => v !== undefined && v !== null), {
                message: 'chunk_hashes 不能包含空项'
            }),
        access_level: z.nativeEnum(FileAccessLevel).default(FileAccessLevel.PROTECTED)
    })
})

// 合并文件路由验证 Schema（用于 POST /merge）
export const MergeFileRouteSchema = MergeFileRequestSchema

// 从 Schema 推断类型
export type CheckChunkRequest = z.infer<typeof CheckChunkRequestSchema>
export type GetFileRequest = z.infer<typeof GetFileRequestSchema>
export type DownloadFileRequest = z.infer<typeof DownloadFileRequestSchema>
export type UploadFileRequest = z.infer<typeof UploadFileRequestSchema>
export type MergeFileRequest = z.infer<typeof MergeFileRequestSchema>

// 导出参数类型（方便使用）
export type CheckChunkParams = z.infer<typeof CheckChunkRequestSchema.shape.params>
export type GetFileParams = z.infer<typeof GetFileRequestSchema.shape.params>
export type DownloadFileParams = z.infer<typeof DownloadFileRequestSchema.shape.params>
export type UploadFileBody = z.infer<typeof UploadFileRequestSchema.shape.body>
export type UploadFileHeaders = z.infer<typeof UploadFileRequestSchema.shape.headers>
export type MergeFileBody = z.infer<typeof MergeFileRequestSchema.shape.body>
