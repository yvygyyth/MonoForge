import crypto from 'crypto';
import { toBase64Url } from './hashPepper';

/**
 * RSA签名选项
 */
export interface RSASignatureOptions {
    /** 哈希算法，默认sha256 */
    algorithm?: string;
    /** 填充方式，默认PSS */
    padding?: number;
    /** PSS盐长度，默认为哈希长度 */
    saltLength?: number;
}

/**
 * 使用RSA私钥对数据进行数字签名
 * @param data 要签名的数据
 * @param privateKeyPem 私钥PEM字符串
 * @param options 签名选项
 * @returns base64编码的签名
 */
export function rsaSign(
    data: string,
    privateKeyPem: string,
    options: RSASignatureOptions = {}
): string {
    const {
        algorithm = 'sha256',
        padding = crypto.constants.RSA_PKCS1_PSS_PADDING,
        saltLength = crypto.constants.RSA_PSS_SALTLEN_DIGEST
    } = options;

    try {
        const privateKey = crypto.createPrivateKey(privateKeyPem);
        const signature = crypto.sign(algorithm, Buffer.from(data, 'utf8'), {
            key: privateKey,
            padding,
            saltLength
        });

        return signature.toString('base64');
    } catch (error) {
        throw new Error(`RSA签名失败: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * 使用RSA公钥验证数字签名
 * @param data 原始数据
 * @param signature base64编码的签名
 * @param publicKeyPem 公钥PEM字符串
 * @param options 验证选项
 * @returns 签名是否有效
 */
export function rsaVerify(
    data: string,
    signature: string,
    publicKeyPem: string,
    options: RSASignatureOptions = {}
): boolean {
    const {
        algorithm = 'sha256',
        padding = crypto.constants.RSA_PKCS1_PSS_PADDING,
        saltLength = crypto.constants.RSA_PSS_SALTLEN_DIGEST
    } = options;

    try {
        const publicKey = crypto.createPublicKey(publicKeyPem);
        const isValid = crypto.verify(algorithm, Buffer.from(data, 'utf8'), {
            key: publicKey,
            padding,
            saltLength
        }, Buffer.from(signature, 'base64'));

        return isValid;
    } catch (error) {
        console.error('RSA签名验证失败:', error);
        return false;
    }
}

/**
 * 创建Base64URL编码的RSA签名（用于JWT等场景）
 * @param data 要签名的数据
 * @param privateKeyPem 私钥PEM字符串
 * @param options 签名选项
 * @returns Base64URL编码的签名
 */
export function rsaSignB64Url(
    data: string,
    privateKeyPem: string,
    options: RSASignatureOptions = {}
): string {
    const signature = rsaSign(data, privateKeyPem, options);
    return toBase64Url(Buffer.from(signature, 'base64'));
}

/**
 * 验证Base64URL编码的RSA签名
 * @param data 原始数据
 * @param signatureB64Url Base64URL编码的签名
 * @param publicKeyPem 公钥PEM字符串
 * @param options 验证选项
 * @returns 签名是否有效
 */
export function rsaVerifyB64Url(
    data: string,
    signatureB64Url: string,
    publicKeyPem: string,
    options: RSASignatureOptions = {}
): boolean {
    try {
        // 将Base64URL转换为Base64
        let base64Signature = signatureB64Url.replace(/-/g, '+').replace(/_/g, '/');
        const pad = base64Signature.length % 4;
        if (pad) base64Signature += '='.repeat(4 - pad);

        return rsaVerify(data, base64Signature, publicKeyPem, options);
    } catch (error) {
        console.error('Base64URL RSA签名验证失败:', error);
        return false;
    }
}

/**
 * 创建JWT RS256签名
 * @param data JWT头部和载荷（header.payload）
 * @param privateKeyPem 私钥PEM字符串
 * @returns Base64URL编码的签名
 */
export function createJwtRS256Signature(data: string, privateKeyPem: string): string {
    return rsaSignB64Url(data, privateKeyPem, {
        algorithm: 'sha256',
        padding: crypto.constants.RSA_PKCS1_PADDING // JWT RS256使用PKCS1填充
    });
}

/**
 * 验证JWT RS256签名
 * @param data JWT头部和载荷（header.payload）
 * @param signature Base64URL编码的签名
 * @param publicKeyPem 公钥PEM字符串
 * @returns 签名是否有效
 */
export function verifyJwtRS256Signature(
    data: string,
    signature: string,
    publicKeyPem: string
): boolean {
    return rsaVerifyB64Url(data, signature, publicKeyPem, {
        algorithm: 'sha256',
        padding: crypto.constants.RSA_PKCS1_PADDING // JWT RS256使用PKCS1填充
    });
}
