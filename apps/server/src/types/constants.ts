export enum SecretKey {
    TencentSecretId = 'tencent_secret_id',
    TencentSecretKey = 'tencent_secret_key',
}

export const SecretKeyDescription = {
    [SecretKey.TencentSecretId]: '腾讯云密钥ID',
    [SecretKey.TencentSecretKey]: '腾讯云密钥Key',
} as const;


export const SYSTEM_CONSTANTS = {
    // 超级管理员角色
    SUPER_ADMIN_ROLE_NAME: '超级管理员',
    SUPER_ADMIN_ROLE_DESC: '系统超级管理员，拥有所有接口权限',

    // 默认管理员用户
    DEFAULT_ADMIN_ID: 1,
    DEFAULT_ADMIN_USERNAME: 'admin',
    DEFAULT_ADMIN_PASSWORD: 'admin123',

} as const;