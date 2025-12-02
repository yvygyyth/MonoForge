import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { UploadPath } from "@/common/utils/commonPath";
import { X_FILE_HASH_HEADER } from "@zjasjs/types";

const UPLOAD_DIR = UploadPath;

// 获取绝对路径
const UPLOAD_DIR_ABS = path.resolve(__dirname, UPLOAD_DIR);
// 确保目录存在
try {
    fs.mkdirSync(UPLOAD_DIR_ABS, { recursive: true });
} catch {}

// multer 配置
// 这里用 diskStorage 直接写磁盘，避免整个文件在内存里
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, UPLOAD_DIR_ABS); // 上传目录（绝对路径）
    },
    filename: (req, file, cb) => {
        // 从请求头获取 hash
        const hash = req.headers[X_FILE_HASH_HEADER] as string;

        // 用 hash 作为文件名
        cb(null, hash);
    },
});

const upload = multer({ storage });

export { upload, UPLOAD_DIR, UPLOAD_DIR_ABS };
