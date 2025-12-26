import { Request, Response, NextFunction } from 'express'
import { ServiceResponse } from '@/common/models/serviceResponse'
import { fileService } from './service'
import type {
    CheckChunkParams,
    GetFileParams,
    DownloadFileParams,
    UploadFileBody,
    UploadFileHeaders,
    MergeFileBody,
    FileHash
} from '@zjasjs/types'
import { FileAccessLevel } from '@zjasjs/types'
import { X_FILE_HASH_HEADER } from '@zjasjs/types'
import fs from 'fs'
import busboy from 'busboy'

// 文件流信息类型（内部使用）
export interface FileStreamInfo {
    filename: string
    encoding: string
    mimetype: string
    size: number
}

export const fileController = {
    // 检查文件块是否存在
    checkChunk: async (req: Request, res: Response) => {
        try {
            const { hash } = req.params as CheckChunkParams
            const result = fileService.checkChunkExists(hash)
            const serviceResponse = ServiceResponse.success('检查文件块是否存在成功', result, 200)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure((error as Error).message, null, 500)
            res.status(serviceResponse.code).send(serviceResponse)
        }
    },
    // 获取文件信息
    getFile: async (req: Request, res: Response) => {
        try {
            const { id } = req.params
            const result = fileService.getFileInfoById(Number(id))
            const serviceResponse = ServiceResponse.success('获取文件信息成功', result, 200)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure((error as Error).message, null, 500)
            res.status(serviceResponse.code).send(serviceResponse)
        }
    },
    // 下载文件
    downloadFile: async (req: Request, res: Response) => {
        try {
            const { id } = req.params
            const { name, size, chunk_hashs, access_level } = fileService.getFileChunksAndMetaById(Number(id))
            console.log('res.locals.user', res.locals.user)
            const userId = res.locals.user?.id
            if (access_level === FileAccessLevel.PROTECTED && !userId) {
                const serviceResponse = ServiceResponse.failure('文件访问级别为保护，无法下载', null, 403)
                res.status(serviceResponse.code).send(serviceResponse)
                return
            }

            // 设置响应头
            res.setHeader('Content-Type', 'application/octet-stream')
            res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(name)}"`)
            if (size) {
                res.setHeader('Content-Length', String(size))
            }

            const chunkPaths = fileService.getChunkFilePaths(chunk_hashs)
            // 暂时不用，保证写入时候块文件和数据库记录一致
            // fileService.ensureChunkFilesExist(chunkPaths);

            for (const chunkPath of chunkPaths) {
                await new Promise<void>((resolve, reject) => {
                    const stream = fs.createReadStream(chunkPath)
                    stream.on('error', reject)
                    stream.on('end', () => resolve())
                    stream.pipe(res, { end: false })
                })
            }

            res.end()
        } catch (error) {
            const serviceResponse = ServiceResponse.failure((error as Error).message, null, 500)
            res.status(serviceResponse.code).send(serviceResponse)
        }
    },
    // 检查文件块是否存在（通过请求头）
    checkHeader: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { [X_FILE_HASH_HEADER]: hash } = req.headers as Partial<UploadFileHeaders>

            // 如果没有提供hash，直接跳过检查
            if (!hash) {
                next()
                return
            }

            const exists = fileService.checkChunkExists(hash)

            if (!exists) {
                next()
            } else {
                // 获取文件块详细信息
                const chunk = fileService.getChunkInfo(hash)
                const result = fileService.chunkToResult(chunk as FileHash)
                const serviceResponse = ServiceResponse.success('文件已存在（秒传）', result, 200)
                res.status(serviceResponse.code).send(serviceResponse)
            }
        } catch (error) {
            const serviceResponse = ServiceResponse.failure((error as Error).message, null, 500)
            res.status(serviceResponse.code).send(serviceResponse)
        }
    },
    // 写入磁盘 + 计算hash（支持hash选填）
    writeFileAndHash: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { [X_FILE_HASH_HEADER]: expectedHash } = req.headers as Partial<UploadFileHeaders>
            const bb = busboy({ headers: req.headers })

            let formFields: { [key: string]: string } = {}

            // 处理表单字段
            bb.on('field', (name, value) => {
                formFields[name] = value
            })

            bb.on('file', async (_name, file, info) => {
                try {
                    // 如果提供了hash，直接使用；否则生成临时文件名
                    const fileName = expectedHash || fileService.generateTempFileName()
                    const tempFilePath = fileService.getFilePath(fileName)

                    const { hash, size } = await fileService.writeStreamToFileAndHash({
                        stream: file,
                        destinationPath: tempFilePath
                    })

                    const actualHash = hash
                    const { filename, encoding, mimeType } = info
                    const fileInfo: FileStreamInfo = { filename, encoding, mimetype: mimeType, size }

                    // 验证hash是否匹配（如果提供了expectedHash）
                    if (expectedHash && expectedHash !== actualHash) {
                        fileService.safeDeleteFile(tempFilePath)
                        const serviceResponse = ServiceResponse.failure('文件hash不匹配', null, 400)
                        res.status(serviceResponse.code).send(serviceResponse)
                        return
                    }

                    // 检查文件是否已存在（如果没有提供expectedHash）
                    if (!expectedHash) {
                        const fileDb = fileService.getFileInfoByHash(actualHash)
                        if (fileDb) {
                            fileService.safeDeleteFile(tempFilePath)
                            const result = fileService.fileToResult(fileDb)
                            const serviceResponse = ServiceResponse.success('文件块已存在', result, 200)
                            res.status(serviceResponse.code).send(serviceResponse)
                            return
                        }
                    }

                    // 重命名临时文件为最终文件名
                    fileService.renameFile(tempFilePath, fileService.getFilePath(actualHash))

                    // 成功处理，将文件信息和表单字段存储到res.locals中，供后续中间件使用
                    res.locals.fileInfo = fileInfo
                    res.locals.actualHash = actualHash
                    res.locals.name = formFields.name
                    // 文件访问级别
                    res.locals.accessLevel = formFields.access_level
                    next()
                } catch (error) {
                    const serviceResponse = ServiceResponse.failure((error as Error).message, null, 500)
                    res.status(serviceResponse.code).send(serviceResponse)
                }
            })

            req.pipe(bb)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure((error as Error).message, null, 500)
            res.status(serviceResponse.code).send(serviceResponse)
        }
    },
    // 上传文件记录（上传块成功后中间件）
    uploadFile: async (req: Request, res: Response) => {
        try {
            // 从 writeFileAndHash 中间件获取文件信息和表单字段
            const fileInfo = res.locals.fileInfo as FileStreamInfo
            // 文件块hash
            const actualHash = res.locals.actualHash as string
            // 文件名
            const name = res.locals.name
            // 文件访问级别
            const accessLevel = res.locals.accessLevel as FileAccessLevel | undefined

            // 创建块记录
            const result = fileService.createChunkRecord({
                hash: actualHash,
                size: fileInfo.size
            })

            // 如果提供了文件名，则创建文件记录
            if (name) {
                const fileResult = fileService.createFileRecord({
                    name,
                    fileInfo,
                    chunkHashes: [actualHash],
                    accessLevel: accessLevel || FileAccessLevel.PROTECTED
                })
                const result = fileService.fileToResult(fileResult)
                const serviceResponse = ServiceResponse.success('上传并记录文件成功', result, 200)
                res.status(serviceResponse.code).send(serviceResponse)
            } else {
                const chunkResult = fileService.chunkToResult(result)
                const serviceResponse = ServiceResponse.success('上传块成功', chunkResult, 200)
                res.status(serviceResponse.code).send(serviceResponse)
            }
        } catch (error) {
            const serviceResponse = ServiceResponse.failure((error as Error).message, null, 500)
            res.status(serviceResponse.code).send(serviceResponse)
        }
    },
    // 合并文件
    mergeFile: async (req: Request, res: Response) => {
        try {
            const body: MergeFileBody = req.body
            const result = fileService.mergeFile(body)
            const serviceResponse = ServiceResponse.success('合并文件成功', result, 200)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure((error as Error).message, null, 500)
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }
}
