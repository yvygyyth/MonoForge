import type {
    CreateUserRequest,
    UpdateUserRequest,
    UserResponse,
    LoginRequest,
    LoginResponse,
    ChangePasswordRequest,
    QueryUsersRequest
} from '@zjasjs/types'
import { UserEnabledStatus } from '@zjasjs/types'
import type { UserInfoResponse } from '@zjasjs/types'
import { UserRepository } from '@/api/user/repository'
import type { UserQueryResult, UserForPasswordVerification } from '@/api/user/type'
import type { PaginatedResult } from '@/common/utils/db/queryBuilder'
import { signToken } from '@/common/utils/token'
import { logger } from '@/server'
import { hashPassword, verifyPassword } from '@/common/utils/crypto'

export class UserService {
    private userRepository: UserRepository

    constructor(repository: UserRepository = new UserRepository()) {
        this.userRepository = repository
    }
    /**
     * 创建新用户
     */
    async createUser(params: CreateUserRequest): Promise<number> {
        try {
            // 处理密码哈希
            const hashedPassword = await hashPassword(params.password)

            // 准备创建参数
            const createParams = {
                ...params,
                password_hash: hashedPassword
            }
            return this.userRepository.createUser(createParams)
        } catch (ex) {
            const message = (ex as Error).message
            const isAccountConflict =
                message.includes('UNIQUE constraint failed: users.account') || message.includes('account is not unique')

            const errorMessage = isAccountConflict
                ? `账户 '${params.account}' 已存在`
                : `Error creating user: ${message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 更新用户信息
     */
    async updateUser(params: UpdateUserRequest): Promise<void> {
        try {
            this.userRepository.updateUser(params)
        } catch (ex) {
            const errorMessage = `Error updating user: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 分页查询用户
     */
    queryUsers(params: QueryUsersRequest): PaginatedResult<UserResponse> {
        try {
            const result = this.userRepository.queryUsersByParams(params)
            return {
                data: this.mapQueryResultToResponse(result.data),
                total: result.total
            }
        } catch (ex) {
            const errorMessage = `Error querying users: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 根据ID获取用户
     */
    findById(id: number): UserResponse {
        try {
            const user = this.userRepository.findById(id)
            if (!user) {
                throw new Error('User not found')
            }
            return this.mapQueryResultToResponse([user])[0]
        } catch (ex) {
            const errorMessage = `Error finding user with id ${id}: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 根据账户名判断用户是否存在
     */
    userExistsByAccount(account: string): boolean {
        try {
            return this.userRepository.accountExists(account)
        } catch (ex) {
            const errorMessage = `Error checking if user exists by account ${account}: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 更新用户角色（覆盖模式，适用于前端多选择器）
     */
    updateUserRoles(userId: number, roleIds: number[]): boolean {
        try {
            // 直接设置用户角色，依赖数据库外键约束检查用户是否存在
            const success = this.userRepository.setUserRoles(userId, roleIds)
            if (!success) {
                throw new Error('Failed to update user roles')
            }

            return true
        } catch (ex) {
            const errorMessage = `Error updating roles for user ${userId}: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 删除用户
     */
    deleteUser(id: number): boolean {
        try {
            const isSuccess = this.userRepository.delete(id)
            if (!isSuccess) {
                throw new Error('Failed to delete user')
            }
            return isSuccess
        } catch (ex) {
            const errorMessage = `Error deleting user ${id}: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 修改密码
     */
    async changePassword(userId: number, oldPassword: string, newPassword: string): Promise<boolean> {
        try {
            // 获取密码哈希
            const passwordHash = this.userRepository.findPasswordHashById(userId)
            if (!passwordHash) {
                throw new Error('用户不存在')
            }

            // 验证旧密码
            const isValid = await verifyPassword(oldPassword, passwordHash)
            if (!isValid) {
                throw new Error('原密码不正确')
            }

            // 哈希新密码并更新
            const hashedNewPassword = await hashPassword(newPassword)
            const success = this.userRepository.updatePassword(userId, hashedNewPassword)
            if (!success) {
                throw new Error('密码更新失败')
            }

            return true
        } catch (ex) {
            const errorMessage = `Error changing password for user ${userId}: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 根据ID修改密码（无需旧密码，适用于管理操作）
     */
    async changePasswordById(userId: number, newPassword: string): Promise<void> {
        try {
            // 哈希新密码
            const hashedNewPassword = await hashPassword(newPassword)
            const success = this.userRepository.updatePassword(userId, hashedNewPassword)
            if (!success) {
                throw new Error('密码更新失败')
            }
        } catch (ex) {
            const errorMessage = `Error changing password by id ${userId}: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 将查询结果转换为UserResponse格式
     */
    private mapQueryResultToResponse(rows: UserQueryResult[]): UserResponse[] {
        return rows.map((row) => {
            // 处理 role_ids：将字符串转换为数字数组
            let roleIds: number[] | undefined = undefined
            if (row.role_ids) {
                roleIds = row.role_ids
                    .split(',')
                    .filter((id: string) => id.trim() !== '')
                    .map((id: string) => parseInt(id.trim(), 10))
            }

            return {
                id: row.id,
                account: row.account,
                email: row.email ?? null,
                phone: row.phone ?? null,
                is_enabled: row.is_enabled,
                user_info: {
                    nickname: row.nickname,
                    updated_at: row.profile_updated_at
                },
                roleIds: roleIds
            }
        })
    }

    /**
     * 获取所有用户信息（只查询 user_info 表）
     */
    findAllUserInfo(): UserInfoResponse[] {
        try {
            return this.userRepository.findAllUserProfiles()
        } catch (ex) {
            const errorMessage = `Error finding all user info: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }
}

export const userService = new UserService()

export class AuthService {
    private userRepository: UserRepository

    constructor(repository: UserRepository = new UserRepository()) {
        this.userRepository = repository
    }

    /**
     * 验证用户密码
     * 返回用户基本信息（包含角色信息），用于登录后生成 token
     */
    async verifyAccountPassword(account: string, password: string): Promise<UserForPasswordVerification | null> {
        try {
            // 1. 通过账户获取启用状态、hash密码等信息
            const user = this.userRepository.findByAccountForPassword(account)
            if (!user) {
                return null
            }

            // 2. 检查账户是否启用
            if (user.is_enabled !== UserEnabledStatus.ENABLED) {
                return null
            }

            // 3. 在业务层校验hash密码是否正确
            const isValid = await verifyPassword(password, user.password_hash)
            if (!isValid) {
                return null
            }

            // 4. 密码正确的情况下，再去查用户的角色关联信息

            return user
        } catch (ex) {
            logger.error(`密码验证错误: ${(ex as Error).message}`)
            return null
        }
    }

    /**
     * 用户登录
     */
    async login(account: string, password: string): Promise<LoginResponse> {
        try {
            // 使用业务层的密码验证方法
            const user = await this.verifyAccountPassword(account, password)

            if (!user) {
                throw new Error('账户或者密码不正确')
            }

            const roleIds = this.userRepository.getUserRoles(user.id)

            // 生成JWT token，包含用户角色信息
            const token = signToken(
                {
                    id: user.id,
                    account: user.account,
                    role_ids: roleIds
                },
                { expiresInSeconds: 60 * 60 * 24 }
            )

            return { token }
        } catch (ex) {
            const errorMessage = `登录错误: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }
}

export const authService = new AuthService()
