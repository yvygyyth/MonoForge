import crypto from 'crypto';

/**
 * RSA加密选项
 */
export interface RSAEncryptionOptions {
    /** 填充方式，默认使用OAEP */
    padding?: number;
    /** 哈希算法，默认sha256 */
    oaepHash?: string;
}

/**
 * 使用RSA公钥加密数据
 * @param data 要加密的数据
 * @param publicKeyPem 公钥PEM字符串
 * @param options 加密选项
 * @returns base64编码的加密数据
 */
export function rsaEncrypt(
    data: string,
    publicKeyPem: string,
    options: RSAEncryptionOptions = {}
): string {
    const {
        padding = crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash = 'sha256'
    } = options;

    try {
        const publicKey = crypto.createPublicKey(publicKeyPem);
        const encrypted = crypto.publicEncrypt({
            key: publicKey,
            padding,
            oaepHash
        }, Buffer.from(data, 'utf8'));

        return encrypted.toString('base64');
    } catch (error) {
        throw new Error(`RSA加密失败: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * 使用RSA私钥解密数据
 * @param encryptedData base64编码的加密数据
 * @param privateKeyPem 私钥PEM字符串
 * @param options 解密选项
 * @returns 解密后的原始数据
 */
export function rsaDecrypt(
    encryptedData: string,
    privateKeyPem: string,
    options: RSAEncryptionOptions = {}
): string {
    const {
        padding = crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash = 'sha256'
    } = options;

    try {
        const privateKey = crypto.createPrivateKey(privateKeyPem);
        const decrypted = crypto.privateDecrypt({
            key: privateKey,
            padding,
            oaepHash
        }, Buffer.from(encryptedData, 'base64'));

        return decrypted.toString('utf8');
    } catch (error) {
        throw new Error(`RSA解密失败: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * 使用RSA私钥加密数据（用于签名场景）
 * 注意：这种方式主要用于数字签名，不推荐用于数据加密
 * @param data 要加密的数据
 * @param privateKeyPem 私钥PEM字符串
 * @returns base64编码的加密数据
 */
export function rsaPrivateEncrypt(data: string, privateKeyPem: string): string {
    try {
        const privateKey = crypto.createPrivateKey(privateKeyPem);
        const encrypted = crypto.privateEncrypt({
            key: privateKey,
            padding: crypto.constants.RSA_PKCS1_PADDING
        }, Buffer.from(data, 'utf8'));

        return encrypted.toString('base64');
    } catch (error) {
        throw new Error(`RSA私钥加密失败: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * 使用RSA公钥解密数据（用于验证签名场景）
 * @param encryptedData base64编码的加密数据
 * @param publicKeyPem 公钥PEM字符串
 * @returns 解密后的原始数据
 */
export function rsaPublicDecrypt(encryptedData: string, publicKeyPem: string): string {
    try {
        const publicKey = crypto.createPublicKey(publicKeyPem);
        const decrypted = crypto.publicDecrypt({
            key: publicKey,
            padding: crypto.constants.RSA_PKCS1_PADDING
        }, Buffer.from(encryptedData, 'base64'));

        return decrypted.toString('utf8');
    } catch (error) {
        throw new Error(`RSA公钥解密失败: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * 混合加密：使用AES加密数据，RSA加密AES密钥
 * 适用于大量数据的加密场景
 * @param data 要加密的数据
 * @param publicKeyPem RSA公钥
 * @returns 包含加密数据和加密密钥的对象
 */
export function hybridEncrypt(data: string, publicKeyPem: string): {
    encryptedData: string;
    encryptedKey: string;
    iv: string;
} {
    try {
        // 生成随机AES密钥和IV
        const aesKey = crypto.randomBytes(32); // 256位密钥
        const iv = crypto.randomBytes(16); // 128位IV

        // 使用AES加密数据
        const cipher = crypto.createCipheriv('aes-256-cbc', aesKey, iv);
        let encryptedData = cipher.update(data, 'utf8', 'base64');
        encryptedData += cipher.final('base64');

        // 使用RSA加密AES密钥
        const encryptedKey = rsaEncrypt(aesKey.toString('base64'), publicKeyPem);

        return {
            encryptedData,
            encryptedKey,
            iv: iv.toString('base64')
        };
    } catch (error) {
        throw new Error(`混合加密失败: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * 混合解密：使用RSA解密AES密钥，然后使用AES解密数据
 * @param encryptedData base64编码的加密数据
 * @param encryptedKey base64编码的加密AES密钥
 * @param iv base64编码的初始化向量
 * @param privateKeyPem RSA私钥
 * @returns 解密后的原始数据
 */
export function hybridDecrypt(
    encryptedData: string,
    encryptedKey: string,
    iv: string,
    privateKeyPem: string
): string {
    try {
        // 使用RSA解密AES密钥
        const aesKeyBase64 = rsaDecrypt(encryptedKey, privateKeyPem);
        const aesKey = Buffer.from(aesKeyBase64, 'base64');
        const ivBuffer = Buffer.from(iv, 'base64');

        // 使用AES解密数据
        const decipher = crypto.createDecipheriv('aes-256-cbc', aesKey, ivBuffer);
        let decryptedData = decipher.update(encryptedData, 'base64', 'utf8');
        decryptedData += decipher.final('utf8');

        return decryptedData;
    } catch (error) {
        throw new Error(`混合解密失败: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}
