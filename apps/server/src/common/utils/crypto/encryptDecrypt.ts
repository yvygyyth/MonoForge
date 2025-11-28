import crypto from "crypto";
import { env } from "@/common/utils/envConfig";
const ALGORITHM = "aes-256-gcm";

/**
 * 加密函数（非纯函数）
 * @param plainText 待加密明文
 * @returns base64 编码密文（包含 iv + tag + cipher）
 */
export function encryptSecret(plainText: string): string {
    const key = Buffer.from(env.PRIVATE_SECRET, "hex"); // 环境变量转换为 Buffer
    const iv = crypto.randomBytes(12); // GCM 推荐 12 字节 IV
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    const encrypted = Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]);
    const tag = cipher.getAuthTag();

    // 拼接 iv + tag + encrypted 并 base64
    return Buffer.concat([iv, tag, encrypted]).toString("base64");
}

/**
 * 解密函数（非纯函数）
 * @param cipherText base64 编码密文（包含 iv + tag + cipher）
 * @returns 解密后的明文
 */
export function decryptSecret(cipherText: string): string {
    const key = Buffer.from(env.PRIVATE_SECRET, "hex");
    const data = Buffer.from(cipherText, "base64");

    const iv = data.subarray(0, 12);
    const tag = data.subarray(12, 28);
    const encrypted = data.subarray(28);

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(tag);

    return decipher.update(encrypted, undefined, "utf8") + decipher.final("utf8");
}
