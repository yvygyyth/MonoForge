import type { UserRoleDb, UserProfileDb, UserQueryResult } from '@/api/user/type'
import type { UpdateUserRequest, QueryUsersRequest, UserInfoResponse } from '@zjasjs/types'
import type { InsertUserRow, UserForPasswordVerification } from '@/api/user/type'
import { QueryBuilder, type PaginatedResult } from '@/common/utils/db/queryBuilder'
import { db } from '@/db'

export class UserRepository {
    /**
     * 创建新用户（Repository层）
     */
    createUser(params: InsertUserRow): number {
        const transaction = db.transaction(() => {
            // 1. 创建用户
            const accountStmt = db.prepare(`
				INSERT INTO users (account, email, phone) VALUES (?, ?, ?)
			`)
            const accountResult = accountStmt.run(params.account, params.email || null, params.phone || null)
            const userId = accountResult.lastInsertRowid as number

            // 2. 创建认证信息
            const userInfoStmt = db.prepare(`
				INSERT INTO auth_credentials (user_id, password_hash) VALUES (?, ?)
			`)
            userInfoStmt.run(userId, params.password_hash)

            // 3. 创建资料
            const profileStmt = db.prepare(`
				INSERT INTO user_profile (user_id, nickname) VALUES (?, ?)
			`)
            profileStmt.run(userId, params.nickname || null)

            // 4. 分配角色（如果有）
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

        return transaction()
    }

    /**
     * 更新用户（Repository层）
     */
    updateUser(params: UpdateUserRequest): void {
        const transaction = db.transaction(() => {
            const userId = params.id

            // 1. 更新用户基础信息
            if (params.account || params.email !== undefined || params.phone !== undefined) {
                const accountStmt = db.prepare(`
					UPDATE users
					SET account = COALESCE(?, account),
					    email = COALESCE(?, email),
					    phone = COALESCE(?, phone),
					    updated_at = strftime('%s','now')
					WHERE id = ?
				`)
                const result = accountStmt.run(params.account, params.email ?? null, params.phone ?? null, userId)
                if (result.changes === 0) {
                    throw new Error('User not found for update')
                }
            }

            // 2. 更新资料
            if (params.nickname !== undefined) {
                const nicknameStmt = db.prepare(`
					UPDATE user_profile SET nickname = ?, updated_at = strftime('%s','now') WHERE user_id = ?
				`)
                nicknameStmt.run(params.nickname, userId)
            }
        })

        transaction()
    }

    /**
     * 分页获取用户列表（使用扩展的 QueryBuilder）
     * 返回原始查询结果，数据转换由 Service 层处理
     */
    queryUsersByParams(params: QueryUsersRequest): PaginatedResult<UserQueryResult> {
        const page = params.page ?? 1
        const limit = params.limit ?? 10
        const [createdAfter, createdBefore] = params.timeRange ?? []

        const qb = new QueryBuilder<UserQueryResult>(db, 'users u')
            .select(
                'u.id',
                'u.account',
                'u.email',
                'u.phone',
                'u.created_at',
                'u.updated_at',
                'u.is_enabled',
                'up.nickname',
                'up.updated_at as profile_updated_at',
                'GROUP_CONCAT(ur.role_id) as role_ids'
            )
            .join('user_profile', 'up', 'u.id = up.user_id', 'LEFT')
            .join('user_roles', 'ur', 'u.id = ur.user_id', 'LEFT')
            .like('u.account', params.account)
            .like('up.nickname', params.nickname)
            .like('u.email', params.email)
            .like('u.phone', params.phone)
            .timeRange('u.created_at', createdAfter, createdBefore)
            .groupBy(
                'u.id',
                'u.account',
                'u.email',
                'u.phone',
                'u.created_at',
                'u.updated_at',
                'u.is_enabled',
                'up.nickname',
                'up.updated_at'
            )
            .orderBy('u.created_at DESC')

        const { data, total } = qb.paginate(page, limit, 'u.id')

        return { data, total }
    }

    /**
     * 根据ID获取用户
     */
    findById(id: number): UserQueryResult | null {
        const qb = new QueryBuilder<UserQueryResult>(db, 'users u')
            .select(
                'u.id',
                'u.account',
                'u.email',
                'u.phone',
                'u.created_at',
                'u.updated_at',
                'u.is_enabled',
                'up.nickname',
                'up.updated_at as profile_updated_at',
                'GROUP_CONCAT(ur.role_id) as role_ids'
            )
            .join('user_profile', 'up', 'u.id = up.user_id', 'LEFT')
            .join('user_roles', 'ur', 'u.id = ur.user_id', 'LEFT')
            .eq('u.id', id)
            .groupBy(
                'u.id',
                'u.account',
                'u.email',
                'u.phone',
                'u.created_at',
                'u.updated_at',
                'u.is_enabled',
                'up.nickname',
                'up.updated_at'
            )
            .limit(1)

        const data = qb.execute()
        const row = data[0]
        return row || null
    }
    /**
     * 删除用户
     */
    delete(id: number): boolean {
        const stmt = db.prepare(`DELETE FROM users WHERE id = ?`)
        const result = stmt.run(id)
        return result.changes > 0
    }

    /**
     * 通过账户查询用户密码哈希
     * 返回用户ID、账户、密码哈希和启用状态
     */
    findByAccountForPassword(account: string): UserForPasswordVerification | null {
        const stmt = db.prepare(`
            SELECT u.id, u.account, u.is_enabled, ac.password_hash
            FROM users u
            LEFT JOIN auth_credentials ac ON u.id = ac.user_id
            WHERE u.account = ?
            LIMIT 1
        `)
        const result = stmt.get(account) as
            | { id: number; account: string; password_hash: string; is_enabled: number }
            | undefined
        return result || null
    }

    /**
     * 通过ID查询用户密码哈希
     * 返回密码哈希字符串
     */
    findPasswordHashById(id: number): string | null {
        const stmt = db.prepare(`
            SELECT ac.password_hash
            FROM auth_credentials ac
            WHERE ac.user_id = ?
            LIMIT 1
        `)
        const result = stmt.get(id) as { password_hash: string } | undefined
        return result?.password_hash || null
    }

    /**
     * 修改密码（Repository层只负责数据库操作，密码验证和哈希应在Service层处理）
     */
    updatePassword(id: number, hashedPassword: string): boolean {
        const stmt = db.prepare(`
			UPDATE auth_credentials SET password_hash = ?, updated_at = strftime('%s','now') WHERE user_id = ?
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
        const stmt = db.prepare('SELECT COUNT(*) as count FROM users WHERE account = ?')
        const result = stmt.get(account) as { count: number }
        return result.count > 0
    }

    /**
     * 检查账户是否被其他用户使用
     */
    accountExistsForOtherUser(account: string, excludeUserId: number): boolean {
        const stmt = db.prepare('SELECT COUNT(*) as count FROM users WHERE account = ? AND id != ?')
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
     * 获取所有用户资料（查询 user_profile 表）
     */
    findAllUserProfiles(): UserInfoResponse[] {
        const qb = new QueryBuilder<UserProfileDb>(db, 'user_profile up')
            .select('up.user_id', 'up.nickname')
            .orderBy('up.updated_at DESC')

        return qb.execute()
    }
}

export const userRepository = new UserRepository()
