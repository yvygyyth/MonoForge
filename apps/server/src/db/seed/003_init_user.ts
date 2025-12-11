import { SYSTEM_CONSTANTS } from '@/types/constants'
import { hashPassword } from '@/common/utils/crypto'
import { db } from '@/db'

/**
 * 初始化超管用户（id=1），并关联超管角色（id=1）
 * - 若 users 表为空：创建 id=1 的用户、认证信息、资料，并关联 id=1 的角色
 * - 若 users 表不为空：不创建新用户，只确保 id=1 的用户关联 id=1 的角色
 * @param roleId 角色ID（应该是1，即超级管理员角色）
 * @returns 用户ID（如果创建成功或已存在则返回1，否则返回0）
 */
export async function initUserSeed(): Promise<number> {
    const account = SYSTEM_CONSTANTS.DEFAULT_ADMIN_USERNAME
    const nickname = SYSTEM_CONSTANTS.DEFAULT_ADMIN_USERNAME
    const defaultPassword = SYSTEM_CONSTANTS.DEFAULT_ADMIN_PASSWORD
    const userId = SYSTEM_CONSTANTS.DEFAULT_ADMIN_ID // 确保使用 id=1
    const adminRoleId = SYSTEM_CONSTANTS.DEFAULT_ADMIN_ID // 确保关联 id=1 的角色

    // 检查 users 表是否为空
    const usersCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number }
    const isUsersEmpty = usersCount.count === 0

    if (isUsersEmpty) {
        // 表为空，创建 id=1 的用户（触发器不会阻止 INSERT 操作）
        const password_hash = await hashPassword(defaultPassword)

        db.transaction(() => {
            // 插入用户，明确指定 id=1
            db.prepare(
                `
                INSERT INTO users (id, account, email, phone) VALUES (?, ?, ?, ?)
            `
            ).run(userId, account, null, null)

            // 创建认证信息
            db.prepare(
                `
                INSERT INTO auth_credentials (user_id, password_hash) VALUES (?, ?)
            `
            ).run(userId, password_hash)

            // 创建用户资料
            db.prepare(
                `
                INSERT INTO user_profile (user_id, nickname) VALUES (?, ?)
            `
            ).run(userId, nickname)

            // 关联 id=1 的角色（确保关联的是 id=1 的角色）
            db.prepare(
                `
                INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)
            `
            ).run(userId, adminRoleId)
        })()

        return userId
    } else {
        // 表不为空，不创建新用户，只确保 id=1 的用户关联 id=1 的角色
        const userId1 = db.prepare('SELECT id FROM users WHERE id = ? LIMIT 1').get(userId) as
            | { id: number }
            | undefined

        if (userId1) {
            // id=1 的用户存在，确保它关联了 id=1 的角色
            // INSERT OR IGNORE 不会触发 UPDATE/DELETE 触发器，所以不会被阻止
            db.prepare('INSERT OR IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)').run(userId, adminRoleId)
            return userId
        } else {
            // id=1 的账户不存在，表不为空时不创建新账户
            return 0
        }
    }
}
