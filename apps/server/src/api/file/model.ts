import { z } from "zod";
import { commonValidations } from "@/common/utils/commonValidation";

export const X_FILE_HASH_HEADER = "x-file-hash";

export const FileInfoSchema = z.object({
    id: z.number(),
    name: z.string(),
    size: z.number(),
    file_hash: z.string(),          // 完整文件的hash值（由所有块hash计算得出）
    file_type: z.string(),
    chunk_hashs: z.string(),        // JSON字符串，包含所有文件块的hash数组
    created_at: z.number(),
});

export type FileInfo = z.infer<typeof FileInfoSchema>;


export const FileHashSchema = z.object({
    id: z.number(),
    hash: z.string(),               // 单个文件块的hash值（实际存储在磁盘上的文件名）
    size: z.number(),               // 单个文件块的大小
    cite: z.number(),               // 引用计数，表示有多少个文件使用了这个块
    created_at: z.number(),
});

export type FileHash = z.infer<typeof FileHashSchema>;

// ====================
// 获取块接口（通过hash）
// ====================
export const HasHashSchema = z.object({
    params: z.object({
        // 注意：这里的hash根据接口用途不同，含义不同：
        // - /chunk/{hash} 接口：表示文件块hash（检查单个块是否存在）
        hash: z.string().min(1, "hash不能为空"),
    }),
});

// ====================
// 通过ID获取文件接口
// ====================
export const HasIdSchema = z.object({
    params: z.object({ id: commonValidations.id }),
});

export type HasHashSchemaParams = z.infer<typeof HasHashSchema.shape.params>;
export type HasIdSchemaParams = z.infer<typeof HasIdSchema.shape.params>;


export const UploadFileSchema = z.object({
    body: z.object({
        name: z.string().optional(),    // 可选，表示上传完成后写入 files 表
    }),
    headers: z.object({
        // 可选的文件hash，用于预校验和秒传
        // - 如果是小文件：这是完整文件的hash
        // - 如果是大文件分块：这是单个块的hash
        [X_FILE_HASH_HEADER]: z.string().min(1).optional(),
        "content-type": z.string().includes("multipart/form-data"),
    }),
    file: z.any(), // 浏览器 File 或 Node Buffer/Stream
});

export type UploadFileParams = z.infer<typeof UploadFileSchema.shape.body>;
export type UploadFileHeaders = z.infer<typeof UploadFileSchema.shape.headers>;


// ====================
// 合并接口（大文件上传完成后调用）
// ====================
export const MergeFileSchema = z.object({
    body: z.object({
        file_hash: z.string(),          // 完整文件的hash值（由chunk_hashs数组计算得出）
        name: z.string(),               // 文件名
        size: z.number(),               // 完整文件的总大小
        file_type: z.string(),          // 文件类型/扩展名
        chunk_hashs: z.array(z.string().min(1, "块hash不能为空"))  // 文件块hash数组，按顺序排列
            .min(1, "必须提供至少一个块hash")
            .refine(arr => arr.every(v => v !== void 0 && v !== null), {
                message: "chunk_hashes 不能包含空项"
            })
    }),
});

export type MergeFileParams = z.infer<typeof MergeFileSchema.shape.body>;


// 文件块返回结果（用于上传块成功后返回）
export const ChunkResultSchema = z.object({
    id: z.number(),
    size: z.number(),
    created_at: z.number(),
});

// 文件返回结果（用于上传文件成功后返回）
export const FileResultSchema = z.object({
    id: z.number(),
    name: z.string(),
    size: z.number(),
    file_type: z.string(),
    file_url: z.string(),
    created_at: z.number(),
});

export type ChunkResult = z.infer<typeof ChunkResultSchema>;
export type FileResult = z.infer<typeof FileResultSchema>;







