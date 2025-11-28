/**
 * 版本号比较工具函数
 * 支持语义版本号（Semantic Versioning）的比较
 */

/**
 * 解析版本号字符串为数字数组
 * @param version 版本号字符串，如 "1.2.3"
 * @returns 数字数组，如 [1, 2, 3]
 */
function parseVersion(version: string): number[] {
    return version.split('.').map(part => {
        const num = parseInt(part, 10);
        return isNaN(num) ? 0 : num;
    });
}

/**
 * 比较两个版本号
 * @param version1 版本号1
 * @param version2 版本号2
 * @returns 
 *   - 正数：version1 > version2
 *   - 0：version1 = version2
 *   - 负数：version1 < version2
 */
export function compareVersions(version1: string, version2: string): number {
    const v1Parts = parseVersion(version1);
    const v2Parts = parseVersion(version2);

    // 确保两个版本号有相同的长度，不足的部分用0补齐
    const maxLength = Math.max(v1Parts.length, v2Parts.length);

    for (let i = 0; i < maxLength; i++) {
        const v1Part = v1Parts[i] || 0;
        const v2Part = v2Parts[i] || 0;

        if (v1Part > v2Part) return 1;
        if (v1Part < v2Part) return -1;
    }

    return 0;
}

/**
 * 检查新版本号是否大于当前版本号
 * @param newVersion 新版本号
 * @param currentVersion 当前版本号
 * @returns 是否新版本号大于当前版本号
 */
export function isVersionGreater(newVersion: string, currentVersion: string): boolean {
    return compareVersions(newVersion, currentVersion) > 0;
}

/**
 * 检查版本号是否有效
 * @param version 版本号字符串
 * @returns 是否为有效的版本号格式
 */
export function isValidVersion(version: string): boolean {
    if (!version || typeof version !== 'string') return false;

    // 基本的版本号格式检查：至少包含一个数字和点
    const versionRegex = /^\d+(\.\d+)*$/;
    return versionRegex.test(version);
}
