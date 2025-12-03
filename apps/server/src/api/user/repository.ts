import type { UserDb, SimpleUserDb, UserInsertRow, UserUpdateRow, QueryUsersParams, UserRoleDb } from '@/api/user/type'
import { QueryBuilder, type PaginatedResult } from '@/common/utils/db/queryBuilder'
import { verifyPassword } from '@/common/utils/crypto'
import { db } from '@/db'

export class UserRepository {
    /**
     * 检查 UUID 是否存在
     */
    uuidExists(uuid: string): boolean {
        const stmt = db.prepare('SELECT COUNT(*) as count FROM accounts WHERE uuid = ?')
        const result = stmt.get(uuid) as { count: number }
        return result.count > 0
    }

    /**
     * 将查询结果转换为UserDb对象
     */
    private mapRowToUser(row: any): UserDb {
        return {
            id: row.id,
            uuid: row.uuid,
            account: row.account,
            password_hash: row.password_hash,
            nickname: row.nickname,
            is_enabled: row.is_enabled ?? 1,
            last_login: row.last_login,
            created_at: row.created_at,
            roleIds: row.role_ids ? row.role_ids.split(',').map(Number) : []
        }
    }

    /**
     * 将查询结果转换为SimpleUserDb对象（不包含角色信息）
     */
    private mapRowToSimpleUser(row: any): SimpleUserDb {
        return {
            id: row.id,
            uuid: row.uuid,
            account: row.account,
            password_hash: row.password_hash,
            nickname: row.nickname,
            is_enabled: row.is_enabled ?? 1,
            last_login: row.last_login,
            created_at: row.created_at
        }
    }

    /**
     * 获取所有用户（包含角色信息）
     */
    findAll(): UserDb[] {
        const qb = new QueryBuilder<UserDb>(db, 'accounts a')
            .select(
                'a.id',
                'a.uuid',
                'a.account',
                'a.is_enabled',
                'ui.password_hash',
                'ui.nickname',
                'ui.last_login',
                'a.created_at',
                'GROUP_CONCAT(ur.role_id) as role_ids'
            )
            .join('user_info', 'ui', 'a.id = ui.user_id', 'LEFT')
            .join('user_roles', 'ur', 'a.id = ur.user_id', 'LEFT')
            .groupBy(
                'a.id',
                'a.uuid',
                'a.account',
                'a.is_enabled',
                'ui.password_hash',
                'ui.nickname',
                'ui.last_login',
                'a.created_at'
            )
            .orderBy('a.created_at DESC')

        const data = qb.execute()
        return data.map((row) => this.mapRowToUser(row))
    }

    /**
     * 获取所有用户（仅包含账户表和用户信息表，不包含角色）
     */
    findAllSimple(): SimpleUserDb[] {
        const qb = new QueryBuilder<SimpleUserDb>(db, 'accounts a')
            .select(
                'a.id',
                'a.uuid',
                'a.account',
                'a.is_enabled',
                'ui.password_hash',
                'ui.nickname',
                'ui.last_login',
                'a.created_at'
            )
            .join('user_info', 'ui', 'a.id = ui.user_id', 'LEFT')
            .orderBy('a.created_at DESC')

        const data = qb.execute()
        return data.map((row) => this.mapRowToSimpleUser(row))
    }

    /**
     * 分页获取用户列表（使用扩展的 QueryBuilder）
     */
    queryUsersByParams(params: QueryUsersParams): PaginatedResult<UserDb> {
        const page = params.page ?? 1
        const limit = params.limit ?? 10
        const [createdAfter, createdBefore] = params.timeRange ?? []

        const qb = new QueryBuilder<UserDb>(db, 'accounts a')
            .select(
                'a.id',
                'a.uuid',
                'a.account',
                'a.is_enabled',
                'ui.password_hash',
                'ui.nickname',
                'ui.last_login',
                'a.created_at',
                'GROUP_CONCAT(ur.role_id) as role_ids'
            )
            .join('user_info', 'ui', 'a.id = ui.user_id', 'LEFT')
            .join('user_roles', 'ur', 'a.id = ur.user_id', 'LEFT')
            .like('a.account', params.account)
            .like('ui.nickname', params.nickname)
            .timeRange('a.created_at', createdAfter, createdBefore)
            .groupBy(
                'a.id',
                'a.uuid',
                'a.account',
                'a.is_enabled',
                'ui.password_hash',
                'ui.nickname',
                'ui.last_login',
                'a.created_at'
            )
            .orderBy('a.created_at DESC')

        const { data, total } = qb.paginate(page, limit, 'a.id')

        // 转换数据格式
        const users = data.map((row) => this.mapRowToUser(row))

        return { data: users, total }
    }

    /**
     * 根据ID获取用户
     */
    findById(id: number): UserDb | null {
        const qb = new QueryBuilder<UserDb>(db, 'accounts a')
            .select(
                'a.id',
                'a.uuid',
                'a.account',
                'a.is_enabled',
                'ui.password_hash',
                'ui.nickname',
                'ui.last_login',
                'a.created_at',
                'GROUP_CONCAT(ur.role_id) as role_ids'
            )
            .join('user_info', 'ui', 'a.id = ui.user_id', 'LEFT')
            .join('user_roles', 'ur', 'a.id = ur.user_id', 'LEFT')
            .eq('a.id', id)
            .groupBy(
                'a.id',
                'a.uuid',
                'a.account',
                'a.is_enabled',
                'ui.password_hash',
                'ui.nickname',
                'ui.last_login',
                'a.created_at'
            )
            .limit(1)

        const data = qb.execute()
        const row = data[0]
        return row ? this.mapRowToUser(row) : null
    }

    /**
     * 根据账户名获取用户
     */
    findByAccount(account: string): UserDb | null {
        const qb = new QueryBuilder<UserDb>(db, 'accounts a')
            .select(
                'a.id',
                'a.uuid',
                'a.account',
                'a.is_enabled',
                'ui.password_hash',
                'ui.nickname',
                'ui.last_login',
                'a.created_at',
                'GROUP_CONCAT(ur.role_id) as role_ids'
            )
            .join('user_info', 'ui', 'a.id = ui.user_id', 'LEFT')
            .join('user_roles', 'ur', 'a.id = ur.user_id', 'LEFT')
            .eq('a.account', account)
            .groupBy(
                'a.id',
                'a.uuid',
                'a.account',
                'a.is_enabled',
                'ui.password_hash',
                'ui.nickname',
                'ui.last_login',
                'a.created_at'
            )
            .limit(1)

        const data = qb.execute()
        const row = data[0]
        return row ? this.mapRowToUser(row) : null
    }

    /**
     * 删除用户
     */
    delete(id: number): boolean {
        const stmt = db.prepare(`DELETE FROM accounts WHERE id = ?`)
        const result = stmt.run(id)
        return result.changes > 0
    }

    /**
     * 更新最后登录时间
     */
    updateLastLogin(id: number): void {
        const stmt = db.prepare(`
			UPDATE user_info SET last_login = strftime('%s','now') WHERE user_id = ?
		`)
        stmt.run(id)
    }

    /**
     * 验证用户密码
     */
    async verifyPassword(account: string, password: string): Promise<UserDb | null> {
        const user = this.findByAccount(account)
        if (!user) return null

        const isValid = await verifyPassword(password, user.password_hash)
        return isValid ? user : null
    }

    /**
     * 修改密码（Repository层只负责数据库操作，密码验证和哈希应在Service层处理）
     */
    updatePassword(id: number, hashedPassword: string): boolean {
        const stmt = db.prepare(`
			UPDATE user_info SET password_hash = ? WHERE user_id = ?
		`)
        const result = stmt.run(hashedPassword, id)
        return result.changes > 0
    }

    /**
     * 获取用户的角色列表
     */
    getUserRoles(userId: number): number[] {
        const roles = new QueryBuilder<UserRoleDb>(db, 'user_roles').select('role_id').eq('user_id', userId).execute()
        return roles.map((row) => row.role_id)
    }

    /**
     * 检查账户是否存在
     */
    accountExists(account: string): boolean {
        const stmt = db.prepare('SELECT COUNT(*) as count FROM accounts WHERE account = ?')
        const result = stmt.get(account) as { count: number }
        return result.count > 0
    }

    /**
     * 检查账户是否被其他用户使用
     */
    accountExistsForOtherUser(account: string, excludeUserId: number): boolean {
        const stmt = db.prepare('SELECT COUNT(*) as count FROM accounts WHERE account = ? AND id != ?')
        const result = stmt.get(account, excludeUserId) as { count: number }
        return result.count > 0
    }

    /**
     * 设置用户角色（覆盖模式）
     * 适用于前端多选择器场景，直接用新的角色列表覆盖用户的所有角色
     */
    setUserRoles(userId: number, roleIds: number[]): boolean {
        const transaction = db.transaction(() => {
            // 1. 删除用户的所有现有角色
            const deleteStmt = db.prepare('DELETE FROM user_roles WHERE user_id = ?')
            deleteStmt.run(userId)

            // 2. 添加新的角色列表
            if (roleIds.length > 0) {
                const insertStmt = db.prepare('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)')
                for (const roleId of roleIds) {
                    insertStmt.run(userId, roleId)
                }
            }
        })

        try {
            transaction()
            return true
        } catch (error) {
            return false
        }
    }

    /**
     * 创建新用户（Repository层）
     */
    createUser(params: UserInsertRow & { roleIds?: number[] }): UserDb {
        const transaction = db.transaction(() => {
            // 1. 创建账户
            const accountStmt = db.prepare(`
				INSERT INTO accounts (uuid, account) VALUES (?, ?)
			`)
            const accountResult = accountStmt.run(params.uuid, params.account)
            const userId = accountResult.lastInsertRowid as number

            // 2. 创建用户信息
            const userInfoStmt = db.prepare(`
				INSERT INTO user_info (user_id, password_hash, nickname) VALUES (?, ?, ?)
			`)
            userInfoStmt.run(userId, params.password_hash, params.nickname || null)

            // 3. 分配角色（如果有）
            if (params.roleIds && params.roleIds.length > 0) {
                const roleStmt = db.prepare(`
					INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)
				`)
                for (const roleId of params.roleIds) {
                    roleStmt.run(userId, roleId)
                }
            }

            return userId
        })

        const userId = transaction()
        const user = this.findById(userId)
        if (!user) throw new Error('Failed to create user')

        return user
    }

    /**
     * 更新用户（Repository层）
     */
    updateUser(params: UserUpdateRow & { roleIds?: number[] }): UserDb {
        const transaction = db.transaction(() => {
            const userId = params.id

            // 1. 更新账户信息
            if (params.account) {
                const accountStmt = db.prepare(`
					UPDATE accounts SET account = ? WHERE id = ?
				`)
                const result = accountStmt.run(params.account, userId)
                if (result.changes === 0) {
                    throw new Error('User not found for account update')
                }
            }

            // 2. 更新用户信息
            if (params.password_hash) {
                const passwordStmt = db.prepare(`
					UPDATE user_info SET password_hash = ? WHERE user_id = ?
				`)
                passwordStmt.run(params.password_hash, userId)
            }

            if (params.nickname !== undefined) {
                const nicknameStmt = db.prepare(`
					UPDATE user_info SET nickname = ? WHERE user_id = ?
				`)
                nicknameStmt.run(params.nickname, userId)
            }

            // 3. 更新角色（覆盖模式）
            if (params.roleIds !== undefined) {
                // 删除现有角色
                const deleteRolesStmt = db.prepare(`
					DELETE FROM user_roles WHERE user_id = ?
				`)
                deleteRolesStmt.run(userId)

                // 添加新角色
                if (params.roleIds.length > 0) {
                    const addRoleStmt = db.prepare(`
						INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)
					`)
                    for (const roleId of params.roleIds) {
                        addRoleStmt.run(userId, roleId)
                    }
                }
            }
        })

        transaction()
        const user = this.findById(params.id)
        if (!user) throw new Error('Failed to update user')

        return user
    }
}

export const userRepository = new UserRepository()
