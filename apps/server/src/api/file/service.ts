import type { FileInsert, FileStreamInfo } from "./type";
import type {
    MergeFileBody,
    FileHash,
    ChunkResult,
    FileInfo,
    FileResult
} from "@zjasjs/types";
import { fileRepository } from "./repository";
import { UPLOAD_DIR_ABS } from "./multer";
import path from "path";
import fs from "fs";
import { UploadPath } from "@/common/utils/commonPath";
import { createStreamHash, stringToHash } from "@/common/utils/crypto";
import { generateFileDownloadUrl } from "@/common/utils/fileDownloadUrl";
import type { Readable } from "stream";

export class FileService {
    readonly UPLOAD_DIR_ABS = path.resolve(__dirname, UploadPath);

    // 检查文件块是否存在
    checkChunkExists(hash: string) {
        return fileRepository.checkChunkExists(hash);
    }

    // 获取文件块信息
    getChunkInfo(hash: string) {
        return fileRepository.getFileHashByHash(hash);
    }

    // 获取文件信息（通过ID）
    getFileInfoById(id: number) {
        const file = fileRepository.getFileById(id);
        if (!file) {
            throw new Error("文件不存在");
        }
        return file;
    }

    // 获取文件信息（通过hash）
    getFileInfoByHash(hash: string) {
        return fileRepository.getFileByHash(hash);
    }

    // 解析并返回文件与块hash列表（通过ID）
    getFileChunksAndMetaById(id: number): MergeFileBody {
        const file = this.getFileInfoById(id);
        let chunkHashes: string[] = [];
        try {
            const parsed = JSON.parse(file.chunk_hashs || "[]");
            if (Array.isArray(parsed)) {
                chunkHashes = parsed;
            }
        } catch {
            throw new Error("文件数据损坏：缺少块信息");
        }
        if (!Array.isArray(chunkHashes) || chunkHashes.length === 0) {
            throw new Error("文件数据损坏：缺少块信息");
        }
        return {
            ...file,
            chunk_hashs: chunkHashes
        };
    }

    // 将 chunk hash 转为磁盘路径（绝对路径）
    getChunkFilePaths(chunkHashes: string[]) {
        return chunkHashes.map((h) => path.join(UPLOAD_DIR_ABS, h));
    }

    // 校验所有块文件均存在(暂时不用，保证写入时候块文件和数据库记录一致)
    ensureChunkFilesExist(paths: string[]) {
        for (const p of paths) {
            if (!fs.existsSync(p)) {
                throw new Error(`文件块缺失: ${path.basename(p)}`);
            }
        }
    }
    // 合并文件
    mergeFile(file: MergeFileBody): FileInfo {
        const { chunk_hashs, file_hash } = file;

        // 1. 检查文件是否存在
        const fileDb = fileRepository.getFileByHash(file_hash);
        if (fileDb) {
            return fileDb;
        }

        // 2. 检查所有块是否存在
        const checkResult = fileRepository.batchCheckChunks(chunk_hashs);
        if (checkResult.missing_hashes.length > 0) {
            throw new Error(`缺少文件块: ${checkResult.missing_hashes.join(', ')}`);
        }

        const chunk_hashs_str = JSON.stringify(chunk_hashs);

        const expected_file_hash = stringToHash(chunk_hashs_str);

        // 验证file_hash是否正确
        // 注意：这里我们需要从chunk_hashs推导出应该的file_hash
        // 但我们没有原始文件内容hash，所以只能验证多块文件的情况
        if (expected_file_hash !== file_hash) {
            throw new Error("合并文件hash不匹配");
        }


        const fileInfo = fileRepository.insertFile(file, chunk_hashs_str);
        if (!fileInfo) {
            throw new Error('创建文件记录失败');
        }

        return fileInfo;
    }

    // 创建块记录
    createChunkRecord(params: {
        hash: string;
        size: number;
    }) {
        const { hash, size } = params;
        // 记录块信息（忽略重复）
        const chunkInfo = fileRepository.insertFileHash({ hash, size });

        if (!chunkInfo) throw new Error("创建块记录失败");

        return chunkInfo;
    }

    // 计算文件hash（统一使用chunk数组的hash）
    private calculateFileHash(chunkHashes: string[]): string {
        // 统一处理：不管单文件还是多文件分块，都使用chunk数组的hash
        const chunk_hashs_str = JSON.stringify(chunkHashes);
        return stringToHash(chunk_hashs_str);
    }

    // 创建文件记录
    createFileRecord(params: {
        name: string;
        fileHash: string;
        fileInfo: FileStreamInfo;
        chunkHashes: string[];
    }) {
        const { name, fileHash, fileInfo, chunkHashes } = params;

        const actualFileHash = this.calculateFileHash(chunkHashes);

        return this.mergeFile({
            file_hash: actualFileHash,
            name,
            size: fileInfo.size,
            file_type: fileInfo.mimetype,
            chunk_hashs: chunkHashes
        });
    }

    // 生成临时文件名
    generateTempFileName(): string {
        return `temp_${Date.now()}_${Math.random().toString(36)}`;
    }

    // 获取文件块的完整路径
    getFilePath(fileName: string): string {
        return path.join(UPLOAD_DIR_ABS, fileName);
    }

    // 安全删除文件
    safeDeleteFile(filePath: string): boolean {
        try {
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                return true;
            }
            return false;
        } catch (error) {
            console.error(`删除文件失败 (${filePath}):`, error);
            return false;
        }
    }

    // 重命名文件
    renameFile(oldPath: string, newPath: string): boolean {
        try {
            if (oldPath !== newPath && fs.existsSync(oldPath)) {
                fs.renameSync(oldPath, newPath);
                return true;
            }
            return false;
        } catch (error) {
            console.error(`重命名文件失败 (${oldPath} -> ${newPath}):`, error);
            return false;
        }
    }

    // 写入可读流到磁盘并计算hash
    async writeStreamToFileAndHash(params: {
        stream: Readable;
        destinationPath: string;
    }): Promise<{ hash: string; size: number }> {
        const { stream, destinationPath } = params;
        return await new Promise<{ hash: string; size: number }>((resolve, reject) => {
            try {
                const writeStream = fs.createWriteStream(destinationPath);
                const { update, digest } = createStreamHash();
                let size = 0;

                stream.on("data", (chunk: Buffer) => {
                    update(chunk);
                    size += chunk.length;
                    const canContinue = writeStream.write(chunk);
                    if (!canContinue) {
                        stream.pause();
                        writeStream.once("drain", () => stream.resume());
                    }
                });

                stream.on("end", () => {
                    writeStream.end();
                });

                stream.on("error", (err) => {
                    writeStream.destroy();
                    reject(err);
                });

                writeStream.on("error", (err) => {
                    reject(err);
                });

                writeStream.on("finish", () => {
                    const hash = digest();
                    resolve({ hash, size });
                });
            } catch (err) {
                reject(err);
            }
        });
    }

    // 数据块到返回结果
    chunkToResult(chunk: FileHash): ChunkResult {
        return {
            id: chunk.id,
            size: chunk.size,
            created_at: chunk.created_at
        };
    }

    // 文件到返回结果
    fileToResult(file: FileInfo): FileResult {
        // 生成文件下载地址
        const file_url = generateFileDownloadUrl(file.id);
        return {
            id: file.id,
            name: file.name,
            size: file.size,
            file_type: file.file_type,
            file_url,
            created_at: file.created_at
        };
    }
}

export const fileService = new FileService();