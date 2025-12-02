import { z } from 'zod'
import { OpenAPIRegistry, extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { createApiResponse } from '@/api-docs/openAPIResponseBuilders'
import { jsonBody } from '@/api-docs/openAPIRequestBuilders'

// 扩展 Zod 以支持 openapi 方法
extendZodWithOpenApi(z)

import {
    FileInfoSchema,
    FileHashSchema,
    ChunkResultSchema,
    FileResultSchema,
    MergeFileRequestSchema
} from '@zjasjs/types'

export const fileRegistry = new OpenAPIRegistry()

// 注册组件
fileRegistry.register('FileInfo', FileInfoSchema)
fileRegistry.register('FileHash', FileHashSchema)
fileRegistry.register('ChunkResult', ChunkResultSchema)
fileRegistry.register('FileResult', FileResultSchema)

// 检查文件块是否存在
fileRegistry.registerPath({
    method: 'get',
    path: '/file/chunk/{hash}',
    tags: ['File'],
    summary: '检查文件块是否存在',
    description:
        '通过文件块hash值检查该块是否已存在，用于分块上传的秒传判断。注意：这里的hash是单个文件块的hash，不是完整文件的hash。',
    request: {
        params: z.object({
            hash: z.string().describe('文件块的hash值（单个块的hash，不是完整文件hash）')
        })
    },
    responses: createApiResponse(z.boolean(), 'Success')
})

// 获取文件信息
fileRegistry.registerPath({
    method: 'get',
    path: '/file/file/{id}',
    tags: ['File'],
    summary: '获取文件信息',
    description:
        '通过文件ID获取文件的详细信息，包含自动生成的文件下载地址。file_url字段通过统一的generateFileDownloadUrl函数生成，格式为 /file/download/{id}。',
    request: {
        params: z.object({
            id: z.coerce.number().positive().describe('文件ID')
        })
    },
    responses: createApiResponse(FileResultSchema, 'Success')
})

// 下载文件
fileRegistry.registerPath({
    method: 'get',
    path: '/file/download/{id}',
    tags: ['File'],
    summary: '下载文件',
    description: '通过文件ID下载文件，系统会自动合并所有文件块并返回完整文件。',
    request: {
        params: z.object({
            id: z.coerce.number().positive().describe('文件ID')
        })
    },
    responses: {
        '200': {
            description: '文件内容',
            content: {
                'application/octet-stream': {
                    schema: {
                        type: 'string',
                        format: 'binary'
                    }
                }
            }
        },
        '404': {
            description: '文件不存在'
        },
        '500': {
            description: '服务器错误'
        }
    }
})

// 上传文件
fileRegistry.registerPath({
    method: 'post',
    path: '/file/upload',
    tags: ['File'],
    summary: '上传文件或文件块',
    description: `
上传文件接口，支持两种模式：
1. 小文件直接上传：提供name参数，上传完成后直接创建文件记录
2. 大文件分块上传：不提供name参数，仅上传文件块，后续调用合并接口

支持功能：
- 可选的hash预校验（x-file-hash头）
- 自动秒传检测
- 文件完整性校验
- 临时文件自动清理
    `,
    request: {
        headers: z.object({
            'x-file-hash': z
                .string()
                .optional()
                .describe('可选的hash值，用于预校验和秒传。小文件：完整文件hash；分块上传：单个块hash'),
            'content-type': z.string().describe('必须是multipart/form-data')
        }),
        body: {
            content: {
                'multipart/form-data': {
                    schema: {
                        type: 'object',
                        properties: {
                            file: {
                                type: 'string',
                                format: 'binary',
                                description: '要上传的文件'
                            },
                            name: {
                                type: 'string',
                                description: '可选的文件名，提供则创建完整文件记录'
                            }
                        },
                        required: ['file']
                    }
                }
            }
        }
    },
    responses: {
        '200': {
            description: '上传成功或文件已存在（秒传）',
            content: {
                'application/json': {
                    schema: z.union([
                        // 上传块成功 & 文件已存在（秒传）
                        ChunkResultSchema,
                        // 上传文件成功（包含file_url）
                        FileResultSchema
                    ])
                }
            }
        },
        '400': {
            description: '请求参数错误或文件hash不匹配'
        },
        '500': {
            description: '服务器错误'
        }
    }
})

// 合并文件
fileRegistry.registerPath({
    method: 'post',
    path: '/file/merge',
    tags: ['File'],
    summary: '合并文件块',
    description: `
用于大文件分块上传完成后的合并操作。
将多个文件块按顺序合并成完整文件，并创建文件记录。

注意事项：
- 所有块必须已经上传完成
- chunk_hashs数组的顺序决定合并顺序
- 会自动校验文件完整性
    `,
    request: jsonBody(MergeFileRequestSchema),
    responses: createApiResponse(FileResultSchema, 'Success')
})
