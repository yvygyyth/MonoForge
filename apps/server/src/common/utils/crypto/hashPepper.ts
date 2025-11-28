import { createHmac, type BinaryToTextEncoding } from "crypto";

/**
 * Base64URL 编码工具函数
 * @param input Buffer 或字符串
 * @returns Base64URL 编码的字符串
 */
export const toBase64Url = (input: Buffer | string): string => {
    const base = Buffer.isBuffer(input) ? input.toString("base64") : Buffer.from(input).toString("base64");
    return base.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
};

/**
 * Base64URL 解码工具函数
 * @param input Base64URL 编码的字符串
 * @returns 解码后的 UTF-8 字符串
 */
export const fromBase64Url = (input: string): string => {
    let output = input.replace(/-/g, "+").replace(/_/g, "/");
    const pad = output.length % 4;
    if (pad) output += "=".repeat(4 - pad);
    return Buffer.from(output, "base64").toString("utf8");
};

/**
 * 创建 HMAC 签名
 * @param data 要签名的数据
 * @param secret 密钥
 * @param algorithm 算法，默认 "sha256"
 * @param encoding 输出编码，默认 "buffer"
 * @returns 签名结果
 */
export const createHmacSignature = (
    data: string,
    secret: string,
    algorithm: string = "sha256",
    encoding: BinaryToTextEncoding | "buffer" = "buffer"
): Buffer | string => {
    const hmac = createHmac(algorithm, secret).update(data);
    return encoding === "buffer" ? hmac.digest() : hmac.digest(encoding);
};

/**
 * 创建 Base64URL 编码的 HMAC 签名
 * @param data 要签名的数据
 * @param secret 密钥
 * @param algorithm 算法，默认 "sha256"
 * @returns Base64URL 编码的签名
 */
export const createHmacSignatureB64Url = (
    data: string,
    secret: string,
    algorithm: string = "sha256"
): string => {
    const signature = createHmacSignature(data, secret, algorithm, "buffer") as Buffer;
    return toBase64Url(signature);
};

/**
 * 验证 HMAC 签名
 * @param data 原始数据
 * @param signature 待验证的签名
 * @param secret 密钥
 * @param algorithm 算法，默认 "sha256"
 * @returns 签名是否有效
 */
export const verifyHmacSignature = (
    data: string,
    signature: string,
    secret: string,
    algorithm: string = "sha256"
): boolean => {
    const expectedSignature = createHmacSignatureB64Url(data, secret, algorithm);
    return expectedSignature === signature;
};
