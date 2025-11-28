import { createHash, Hash, type BinaryToTextEncoding } from "crypto";

export function createStreamHash(algorithm: string = "sha256") {
    const hash: Hash = createHash(algorithm);

    const update = (chunk: Buffer | string) => {
        return hash.update(chunk);
    }

    const digest = (encoding: BinaryToTextEncoding = "hex") => hash.digest(encoding);

    return { update, digest };
}


/**
 * 根据字符串生成 hash
 * @param str 输入字符串
 * @param algorithm 哈希算法，默认 "sha256"
 * @param encoding 输出编码，默认 "hex"
 * @returns hash 字符串
 */
export const stringToHash = (
    str: string,
    algorithm: string = "sha256",
    encoding: BinaryToTextEncoding = "hex"
): string => {
    const hash = createHash(algorithm);
    hash.update(str);
    return hash.digest(encoding);
}

export const toHash = (
    input: unknown,
    algorithm: "sha256" | "md5" | "sha1" = "sha256",
    encoding: BinaryToTextEncoding = "hex"
): string => {
    let str: string;

    // 判断是否为字符串
    if (typeof input === "string") {
        str = input;
    } else if (Buffer.isBuffer(input)) {
        str = input.toString("utf8"); // Buffer 转字符串
    } else {
        str = JSON.stringify(input); // 其他类型用 JSON 转字符串
    }

    const hash = createHash(algorithm);
    hash.update(str);
    return hash.digest(encoding);
}