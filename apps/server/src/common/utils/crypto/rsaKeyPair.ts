import crypto from 'crypto';

/**
 * RSA密钥对接口
 */
export interface RSAKeyPair {
    /** 私钥（PEM格式） */
    privateKey: string;
    /** 公钥（PEM格式） */
    publicKey: string;
    /** 密钥长度 */
    keySize: number;
    /** 创建时间 */
    createdAt: Date;
}

/**
 * RSA密钥对生成选项
 */
export interface RSAKeyPairOptions {
    /** 密钥长度，默认2048位 */
    keySize?: number;
    /** 私钥密码短语（可选） */
    passphrase?: string;
}

/**
 * 生成RSA密钥对
 * @param options 密钥生成选项
 * @returns RSA密钥对
 */
export function generateRSAKeyPair(options: RSAKeyPairOptions = {}): RSAKeyPair {
    const { keySize = 2048, passphrase } = options;

    const keyPairOptions: crypto.RSAKeyPairOptions<'pem', 'pem'> = {
        modulusLength: keySize,
        publicKeyEncoding: {
            type: 'spki',
            format: 'pem'
        },
        privateKeyEncoding: {
            type: 'pkcs8',
            format: 'pem',
            ...(passphrase && { cipher: 'aes-256-cbc', passphrase })
        }
    };

    const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', keyPairOptions);

    return {
        privateKey,
        publicKey,
        keySize,
        createdAt: new Date()
    };
}

/**
 * 从PEM字符串加载RSA密钥对
 * @param privateKeyPem 私钥PEM字符串
 * @param publicKeyPem 公钥PEM字符串
 * @param keySize 密钥长度
 * @returns RSA密钥对
 */
export function loadRSAKeyPair(
    privateKeyPem: string,
    publicKeyPem: string,
    keySize: number = 2048
): RSAKeyPair {
    // 验证密钥格式
    try {
        crypto.createPrivateKey(privateKeyPem);
        crypto.createPublicKey(publicKeyPem);
    } catch (error) {
        throw new Error(`无效的RSA密钥格式: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return {
        privateKey: privateKeyPem,
        publicKey: publicKeyPem,
        keySize,
        createdAt: new Date()
    };
}

/**
 * 验证RSA密钥对是否匹配
 * @param keyPair RSA密钥对
 * @returns 是否匹配
 */
export function validateRSAKeyPair(keyPair: RSAKeyPair): boolean {
    try {
        const testData = 'test-validation-data';

        // 使用私钥签名
        const signature = crypto.sign('sha256', Buffer.from(testData), {
            key: keyPair.privateKey,
            padding: crypto.constants.RSA_PKCS1_PSS_PADDING,
        });

        // 使用公钥验证
        const isValid = crypto.verify('sha256', Buffer.from(testData), {
            key: keyPair.publicKey,
            padding: crypto.constants.RSA_PKCS1_PSS_PADDING,
        }, signature);

        return isValid;
    } catch (error) {
        console.error('RSA密钥对验证失败:', error);
        return false;
    }
}

/**
 * 获取RSA公钥的指纹（用于识别）
 * @param publicKeyPem 公钥PEM字符串
 * @returns SHA256指纹（hex格式）
 */
export function getRSAPublicKeyFingerprint(publicKeyPem: string): string {
    try {
        const publicKey = crypto.createPublicKey(publicKeyPem);
        const der = publicKey.export({ type: 'spki', format: 'der' });
        return crypto.createHash('sha256').update(der).digest('hex');
    } catch (error) {
        throw new Error(`无法生成公钥指纹: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}
