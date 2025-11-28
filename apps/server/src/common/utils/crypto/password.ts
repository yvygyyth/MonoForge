import bcrypt from 'bcrypt';

/**
 * 密码哈希轮数，越高越安全但越慢
 */
const SALT_ROUNDS = 12;

/**
 * 对密码进行哈希处理
 * @param password 明文密码
 * @returns Promise<string> 哈希后的密码
 */
export const hashPassword = async (password: string): Promise<string> => {
    try {
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        return hashedPassword;
    } catch (error) {
        throw new Error(`密码哈希失败: ${(error as Error).message}`);
    }
};

/**
 * 验证密码是否正确
 * @param password 明文密码
 * @param hashedPassword 哈希后的密码
 * @returns Promise<boolean> 密码是否匹配
 */
export const verifyPassword = async (password: string, hashedPassword: string): Promise<boolean> => {
    try {
        const isMatch = await bcrypt.compare(password, hashedPassword);
        return isMatch;
    } catch (error) {
        throw new Error(`密码验证失败: ${(error as Error).message}`);
    }
};

/**
 * 生成随机密码
 * @param length 密码长度，默认12位
 * @returns string 随机密码
 */
export const generateRandomPassword = (length: number = 12): string => {
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';

    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * charset.length);
        password += charset[randomIndex];
    }

    return password;
};

/**
 * 检查密码强度
 * @param password 密码
 * @returns object 密码强度信息
 */
export const checkPasswordStrength = (password: string): {
    score: number;
    feedback: string[];
    isStrong: boolean;
} => {
    const feedback: string[] = [];
    let score = 0;

    // 长度检查
    if (password.length >= 8) {
        score += 1;
    } else {
        feedback.push('密码长度至少需要8位');
    }

    if (password.length >= 12) {
        score += 1;
    }

    // 包含小写字母
    if (/[a-z]/.test(password)) {
        score += 1;
    } else {
        feedback.push('密码需要包含小写字母');
    }

    // 包含大写字母
    if (/[A-Z]/.test(password)) {
        score += 1;
    } else {
        feedback.push('密码需要包含大写字母');
    }

    // 包含数字
    if (/\d/.test(password)) {
        score += 1;
    } else {
        feedback.push('密码需要包含数字');
    }

    // 包含特殊字符
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
        score += 1;
    } else {
        feedback.push('密码需要包含特殊字符');
    }

    // 没有连续重复字符
    if (!/(.)\1{2,}/.test(password)) {
        score += 1;
    } else {
        feedback.push('密码不应包含连续重复字符');
    }

    const isStrong = score >= 5;

    return {
        score,
        feedback,
        isStrong
    };
};
