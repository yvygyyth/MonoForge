import express, { Router } from 'express'
import { validateRequest } from '@/common/utils/httpHandlers'
import { fileController } from './controller'
import {
    CheckChunkRouteSchema,
    GetFileRouteSchema,
    DownloadFileRouteSchema,
    UploadFileRouteSchema,
    MergeFileRouteSchema
} from '@zjasjs/types'
import { DOWNLOAD_URL } from '@/common/utils/fileDownloadUrl'

export const fileRouter: Router = express.Router()

/**
 * Hash 校验接口
 * GET /api/file/chunk/:hash
 * 功能：查询 file_hashes 表是否存在该 hash
 * 用于判断块是否已经存在，客户端可以根据返回结果决定是否上传
 */
fileRouter.get('/chunk/:hash', validateRequest(CheckChunkRouteSchema), fileController.checkChunk)

/**
 * 获取文件基本信息
 * GET /api/file/file/:id
 * 功能：通过文件ID获取文件详细信息
 */
fileRouter.get('/info/:id', validateRequest(GetFileRouteSchema), fileController.getFile)

/**
 * 下载文件
 * GET /api/file/download/:id
 * 功能：通过文件ID下载文件
 */
fileRouter.get(`/${DOWNLOAD_URL}/:id`, validateRequest(DownloadFileRouteSchema), fileController.downloadFile)

/**
 * 上传文件接口
 * POST /api/file/upload
 * 功能：上传文件块或完整文件
 * - x-file-hash 可选 → 用于预校验和秒传，不提供则上传后计算
 * - name 可选：
 *   - 有值 → 上传完成后写入 files 表（小文件一次完成上传）
 *   - 无值 → 上传块，等待合并接口完成文件记录（大文件分块上传）
 */
fileRouter.post(
    '/upload',
    validateRequest(UploadFileRouteSchema),
    fileController.checkHeader,
    fileController.writeFileAndHash,
    fileController.uploadFile
)

/**
 * 合并文件接口
 * POST /api/file/merge
 * 功能：用于大文件分块上传完成后调用
 * 必传参数：
 * - hash → 校验完整性
 * - name → 文件名，写入 files 表
 * - chunk_hashes → 所有块 hash
 */
fileRouter.post('/merge', validateRequest(MergeFileRouteSchema), fileController.mergeFile)
