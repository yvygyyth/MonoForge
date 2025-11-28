export const DOWNLOAD_URL = "download";

/**
 * 生成文件下载地址
 * @param fileId 文件ID
 * @returns 文件下载URL路径
 */
export function generateFileDownloadUrl(fileId: number | string): string {
    return `/file/${DOWNLOAD_URL}/${fileId}`
}