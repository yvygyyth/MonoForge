import { loadRSAKeyPair, type RSAKeyPair } from '@/common/utils/crypto'
/**
 * 所有密钥的配置定义
 */
export const loadRSAKeyPairFromEnv = (): RSAKeyPair => {
    const privateKey = `-----BEGIN RSA PRIVATE KEY-----
MIIBOwIBAAJBANXKdLE7WAxrb9rMfQyPYQmTHmg1jDN8Lw3hbcSPMlG1KpkS/uRG
SsBvoJSBrtIvrHnAhyuE89bviXsYprU6GS8CAwEAAQJAQtJYztyBlMAv4e9wVnCq
H9f/9Qpnm+AAxRHkwT8Qt0CaeNayX7xUJAxDsgkpjGjBkYZLRQVG0VLjfxBdklH8
YQIhAPWhheYFwESBsrY+3FpGCvIazOt4YOPWVxh+zes1emHbAiEA3tDYF6OZ7Auk
ksXc+X7eBGDAwhnQYYD/wsuNnIWA2D0CIQC+7tqFbg0Bc4v2bDCfH3kcrsaBdyZh
lFhJWzA32G8UJwIhAN3X678liaQmN3ZXAFt8wEp1lpXrI7lgucVV66nylkU1AiBM
E0H/Z1YHyLI6wLeQj/KHKWKSTvRPZuVfvx5Vn+z39g==
-----END RSA PRIVATE KEY-----`
    const publicKey = `-----BEGIN PUBLIC KEY-----
MFwwDQYJKoZIhvcNAQEBBQADSwAwSAJBANXKdLE7WAxrb9rMfQyPYQmTHmg1jDN8
Lw3hbcSPMlG1KpkS/uRGSsBvoJSBrtIvrHnAhyuE89bviXsYprU6GS8CAwEAAQ==
-----END PUBLIC KEY-----`

    return loadRSAKeyPair(privateKey, publicKey)
}
