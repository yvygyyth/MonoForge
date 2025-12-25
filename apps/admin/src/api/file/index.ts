import { retryConcurrentRequestor, idempotentRequestor } from '@/api/requestor'
import { getUrl } from '/@/utils/axios'
import { useAdminInfo } from '/@/stores/adminInfo'
import type {
    CheckChunkParams,
    GetFileParams,
    DownloadFileParams,
    MergeFileBody,
    ChunkResult,
    FileResult,
    FileInfo
} from '@zjasjs/types'
import { X_FILE_HASH_HEADER } from '@zjasjs/types'
import type { UploadFileParams } from './type'

/**
 * 检查文件块是否存在
 * @param params 包含 hash 的参数对象
 * @returns 返回文件块信息（如果存在）
 */
export const checkChunk = (params: CheckChunkParams) => {
    return idempotentRequestor.get<ApiPromise<ChunkResult | null>>(`/file/chunk/${params.hash}`)
}

/**
 * 获取文件信息
 * @param params 包含 id 的参数对象
 * @returns 返回文件详细信息
 */
export const getFile = (params: GetFileParams) => {
    return idempotentRequestor.get<ApiPromise<FileInfo>>(`/file/info/${params.id}`)
}

/**
 * 获取文件下载 URL
 * @param params 包含 id 的参数对象
 * @returns 返回完整的下载 URL
 */
export const getDownloadUrl = (params: DownloadFileParams): string => {
    // const adminInfo = useAdminInfo()
    const baseUrl = getUrl()
    // const token = adminInfo.getToken()
    const url = `${baseUrl}/file/download/${params.id}`

    // 如果后端支持通过 URL 参数传递 token，可以添加
    // 否则依赖 cookie 或请求头（需要后端配置 CORS）
    // const urlObj = new URL(url)
    // if (token) {
    //     urlObj.searchParams.set('token', token)
    // }

    return url
}

/**
 * 下载文件（使用 a 标签触发下载）
 * @param params 包含 id 的参数对象
 * @param filename 可选的文件名，如果不提供则使用服务器返回的文件名
 */
export const downloadFile = (params: DownloadFileParams, filename?: string): void => {
    const url = getDownloadUrl(params)
    const link = document.createElement('a')
    link.href = url
    link.style.display = 'none'

    // 如果提供了文件名，设置 download 属性
    if (filename) {
        link.download = filename
    }

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
}

/**
 * 上传文件（提供 name 时返回 FileResult）
 */
export function uploadFile(
    params: UploadFileParams & { name: string },
    onProgress?: (progress: ProgressEvent) => void,
    signal?: AbortSignal
): Promise<ApiPromise<FileResult>>
/**
 * 上传文件（不提供 name 时返回 ChunkResult）
 */
export function uploadFile(
    params: UploadFileParams & { name?: undefined },
    onProgress?: (progress: ProgressEvent) => void,
    signal?: AbortSignal
): Promise<ApiPromise<ChunkResult>>
/**
 * 上传文件
 * @param params 上传文件参数
 * @param onProgress 上传进度回调
 * @param signal 取消信号
 * @returns 返回上传结果
 * - 如果提供了 name，返回 FileResult（完整文件上传）
 * - 如果没有提供 name，返回 ChunkResult（块上传）
 */
export function uploadFile(
    params: UploadFileParams,
    onProgress?: (progress: ProgressEvent) => void,
    signal?: AbortSignal
) {
    const { file, name, hash } = params
    const formData = new FormData()
    formData.append('file', file)

    // 只有当name存在且不为空时才添加到formData
    if (name) {
        formData.append('name', name)
    }

    const headers: Record<string, string> = {
        'Content-Type': 'multipart/form-data'
    }

    // 只有当hash存在时才添加到headers
    if (hash) {
        headers[X_FILE_HASH_HEADER] = hash
    }

    return retryConcurrentRequestor.post<ApiPromise<FileResult | ChunkResult>>('/file/upload', formData, {
        headers,
        onUploadProgress: onProgress,
        signal
    })
}

/**
 * 合并文件（用于大文件分块上传完成后调用）
 * @param body 合并文件所需的参数
 * @returns 返回合并后的文件信息
 */
export const mergeFile = (body: MergeFileBody) => {
    return idempotentRequestor.post<ApiPromise<FileResult>>('/file/merge', body)
}
