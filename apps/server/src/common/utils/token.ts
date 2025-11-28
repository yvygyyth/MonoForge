import { toBase64Url, fromBase64Url, createJwtRS256Signature, verifyJwtRS256Signature, type RSAKeyPair } from "@/common/utils/crypto";
import { secretsMapper, SecretKey } from "@/services/secretsMapper";

export interface TokenHeader {
    alg: "RS256";
    typ: "JWT";
}

export interface SignOptions {
    expiresInSeconds?: number;
}

export interface SignPayload {
    id: number;
    uuid: string;
    account: string;
    role_ids: number[];
}

export const signToken = (payload: SignPayload, options: SignOptions = {}): string => {
    const header: TokenHeader = { alg: "RS256", typ: "JWT" };

    const now = Math.floor(Date.now() / 1000);
    // 计算 token 过期时间：取（当前时间 + 配置过期秒数）与密钥过期时间（秒）的最小值
    const secretConfig = secretsMapper.getSecret<RSAKeyPair>(SecretKey.JWT_RSA_KEY_PAIR);
    const keyExpireSeconds = secretConfig ? Math.floor(secretConfig.expiresAt / 1000) : undefined;

    let exp: number | undefined;
    if (typeof options.expiresInSeconds === "number" && options.expiresInSeconds > 0) {
        const candidate = now + options.expiresInSeconds;
        exp = typeof keyExpireSeconds === "number" ? Math.min(candidate, keyExpireSeconds) : candidate;
    } else if (typeof keyExpireSeconds === "number") {
        exp = keyExpireSeconds;
    }

    const withTimes = typeof exp === "number"
        ? { ...payload, iat: now, exp }
        : { ...payload, iat: now };

    const encodedHeader = toBase64Url(JSON.stringify(header));
    const encodedPayload = toBase64Url(JSON.stringify(withTimes));
    const data = `${encodedHeader}.${encodedPayload}`;

    const keyPair = secretConfig.key;
    const encodedSignature = createJwtRS256Signature(data, keyPair.privateKey);

    return `${data}.${encodedSignature}`;
};

export class TokenVerificationError extends Error {
    kind: "MALFORMED" | "INVALID_SIGNATURE" | "EXPIRED";
    constructor(kind: "MALFORMED" | "INVALID_SIGNATURE" | "EXPIRED", message: string) {
        super(message);
        this.name = "TokenVerificationError";
        this.kind = kind;
    }
}

export type VerifiedPayload = SignPayload & {
    iat?: number;
    exp?: number;
};

export const verifyToken = (token: string): VerifiedPayload => {
    const parts = token.split(".");
    if (parts.length !== 3) {
        throw new TokenVerificationError("MALFORMED", "Token structure is invalid");
    }

    const [encodedHeader, encodedPayload, signature] = parts;
    let header: TokenHeader;
    try {
        header = JSON.parse(fromBase64Url(encodedHeader));
    } catch {
        throw new TokenVerificationError("MALFORMED", "Token header is not valid JSON");
    }

    if (header.alg !== "RS256" || header.typ !== "JWT") {
        throw new TokenVerificationError("MALFORMED", "Unsupported token header");
    }

    const data = `${encodedHeader}.${encodedPayload}`;

    // 使用RSA公钥验证签名
    try {
        const keyPair = secretsMapper.getSecret<RSAKeyPair>(SecretKey.JWT_RSA_KEY_PAIR).key;
        const isValidSignature = verifyJwtRS256Signature(data, signature, keyPair.publicKey);

        if (!isValidSignature) {
            throw new TokenVerificationError("INVALID_SIGNATURE", "Token signature mismatch");
        }
    } catch (error) {
        if (error instanceof TokenVerificationError) {
            throw error;
        }
        throw new TokenVerificationError("INVALID_SIGNATURE", `RSA签名验证失败: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    let payload: VerifiedPayload;
    try {
        payload = JSON.parse(fromBase64Url(encodedPayload));
    } catch {
        throw new TokenVerificationError("MALFORMED", "Token payload is not valid JSON");
    }

    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp === "number" && now >= payload.exp) {
        throw new TokenVerificationError("EXPIRED", "Token has expired");
    }

    return payload;
};

/**
 * 获取JWT公钥（用于外部验证）
 * @returns RSA公钥PEM字符串
 */
export const getJWTPublicKey = (): string => {
    const keyPair = secretsMapper.getSecret<RSAKeyPair>(SecretKey.JWT_RSA_KEY_PAIR).key;
    return keyPair.publicKey;
};

