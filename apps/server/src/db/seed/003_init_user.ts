import { SYSTEM_CONSTANTS } from '@/types/constants'
import { UserRepository } from '@/api/user/repository'
import { hashPassword } from '@/common/utils/crypto'
import { numericId16 } from '@/common/utils/crypto/numericId16'
import { db } from '@/db'

/**
 * 初始化超管用户（id=1），并关联超管角色（id=1）
 * - 若 accounts 表为空：创建 id=1 的账户、用户信息，并关联 id=1 的角色
 * - 若 accounts 表不为空：不创建新账户，只确保 id=1 的用户关联 id=1 的角色
 * @param roleId 角色ID（应该是1，即超级管理员角色）
 * @returns 用户ID（如果创建成功或已存在则返回1，否则返回0）
 */
export async function initUserSeed(roleId: number): Promise<number> {
    const repository = new UserRepository()
    const account = SYSTEM_CONSTANTS.DEFAULT_ADMIN_USERNAME
    const nickname = SYSTEM_CONSTANTS.DEFAULT_ADMIN_USERNAME
    const defaultPassword = SYSTEM_CONSTANTS.DEFAULT_ADMIN_PASSWORD
    const userId = SYSTEM_CONSTANTS.DEFAULT_ADMIN_ID // 确保使用 id=1
    const adminRoleId = SYSTEM_CONSTANTS.DEFAULT_ADMIN_ID // 确保关联 id=1 的角色

    // 检查 accounts 表是否为空
    const accountsCount = db.prepare('SELECT COUNT(*) as count FROM accounts').get() as { count: number }
    const isAccountsEmpty = accountsCount.count === 0

    if (isAccountsEmpty) {
        // 表为空，创建 id=1 的账户（触发器不会阻止 INSERT 操作）
        const password_hash = await hashPassword(defaultPassword)

        // 生成唯一 uuid
        let uuid = String(numericId16())
        while (repository.uuidExists(uuid)) {
            uuid = String(numericId16())
        }

        db.transaction(() => {
            // 插入账户，明确指定 id=1
            db.prepare(
                `
                INSERT INTO accounts (id, uuid, account) VALUES (?, ?, ?)
            `
            ).run(userId, uuid, account)

            // 创建用户信息
            db.prepare(
                `
                INSERT INTO user_info (user_id, password_hash, nickname) VALUES (?, ?, ?)
            `
            ).run(userId, password_hash, nickname)

            // 关联 id=1 的角色（确保关联的是 id=1 的角色）
            db.prepare(
                `
                INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)
            `
            ).run(userId, adminRoleId)
        })()

        return userId
    } else {
        // 表不为空，不创建新账户，只确保 id=1 的用户关联 id=1 的角色
        const accountId1 = db.prepare('SELECT id FROM accounts WHERE id = ? LIMIT 1').get(userId) as
            | { id: number }
            | undefined

        if (accountId1) {
            // id=1 的账户存在，确保它关联了 id=1 的角色
            // INSERT OR IGNORE 不会触发 UPDATE/DELETE 触发器，所以不会被阻止
            db.prepare('INSERT OR IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)').run(userId, adminRoleId)
            return userId
        } else {
            // id=1 的账户不存在，表不为空时不创建新账户
            return 0
        }
    }
}
