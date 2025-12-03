import type {
    CreateUserRequest,
    UpdateUserRequest,
    UserResponse,
    SimpleUserResponse,
    LoginRequest,
    LoginResponse,
    ChangePasswordRequest,
    QueryUsersRequest
} from '@zjasjs/types'
import type { UserDb, SimpleUserDb, QueryUsersParams } from '@/api/user/type'
import { UserRepository } from '@/api/user/repository'
import type { PaginatedResult } from '@/common/utils/db/queryBuilder'
import { signToken } from '@/common/utils/token'
import { logger } from '@/server'
import { hashPassword } from '@/common/utils/crypto'
import { numericId16 } from '@/common/utils/crypto/numericId16'

export class UserService {
    private userRepository: UserRepository

    constructor(repository: UserRepository = new UserRepository()) {
        this.userRepository = repository
    }

    /**
     * 获取所有用户
     */
    findAll(): UserResponse[] {
        try {
            const users = this.userRepository.findAll()
            return this.mapUserDbToResponse(users)
        } catch (ex) {
            const errorMessage = `Error finding all users: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 获取所有用户（仅包含账户表和用户信息表，不包含角色）
     */
    findAllSimple(): SimpleUserResponse[] {
        try {
            const users = this.userRepository.findAllSimple()
            return this.mapSimpleUserDbToResponse(users)
        } catch (ex) {
            const errorMessage = `Error finding all simple users: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 分页查询用户
     */
    queryUsers(params: QueryUsersRequest): PaginatedResult<UserResponse> {
        try {
            const queryParams: QueryUsersParams = {
                account: params.account,
                nickname: params.nickname,
                timeRange: params.timeRange,
                page: params.page,
                limit: params.limit
            }
            const result = this.userRepository.queryUsersByParams(queryParams)
            return {
                data: this.mapUserDbToResponse(result.data),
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
            return this.mapUserDbToResponse([user])[0]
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
            // 获取用户信息用于验证密码，如果用户不存在findById会返回null
            const user = this.userRepository.findById(userId)
            if (!user) {
                throw new Error('用户不存在')
            }

            // 验证旧密码
            const isOldPasswordValid = await this.userRepository.verifyPassword(user.account, oldPassword)
            if (!isOldPasswordValid) {
                throw new Error('原密码不正确')
            }

            // 哈希新密码
            const hashedNewPassword = await hashPassword(newPassword)

            // 更新密码，依赖数据库返回值判断是否成功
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
     * 创建新用户
     */
    async createUser(params: CreateUserRequest): Promise<UserResponse> {
        try {
            // 检查账户是否已存在
            if (this.userRepository.accountExists(params.account)) {
                throw new Error(`账户 '${params.account}' 已存在`)
            }

            // 处理密码哈希
            const hashedPassword = await hashPassword(params.password)

            // 生成去重 uuid（使用 numericId16，若冲突则重试）
            let uuid = String(numericId16())
            while (this.userRepository.uuidExists(uuid)) {
                uuid = String(numericId16())
            }

            // 准备创建参数
            const createParams = {
                uuid,
                account: params.account,
                password_hash: hashedPassword,
                nickname: params.nickname || null,
                roleIds: params.roleIds || []
            }

            const user = this.userRepository.createUser(createParams)
            return this.mapUserDbToResponse([user])[0]
        } catch (ex) {
            const errorMessage = `Error creating user: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 更新用户信息
     */
    async updateUser(userId: number, params: CreateUserRequest): Promise<UserResponse> {
        try {
            // 准备更新参数
            const updateParams: any = {
                id: userId,
                account: params.account,
                nickname: params.nickname,
                is_enabled: params.is_enabled,
                roleIds: params.roleIds
            }

            // 如果提供了密码，进行哈希处理
            if (params.password) {
                const hashedPassword = await hashPassword(params.password)
                updateParams.password_hash = hashedPassword
            }

            const user = this.userRepository.updateUser(updateParams)
            return this.mapUserDbToResponse([user])[0]
        } catch (ex) {
            const errorMessage = `Error updating user: ${(ex as Error).message}`
            logger.error(errorMessage)
            throw new Error(errorMessage)
        }
    }

    /**
     * 将UserDb转换为UserResponse
     */
    private mapUserDbToResponse(users: UserDb[]): UserResponse[] {
        return users.map((user) => ({
            id: user.id,
            uuid: user.uuid,
            account: user.account,
            nickname: user.nickname ?? '',
            is_enabled: user.is_enabled,
            last_login: user.last_login,
            created_at: user.created_at,
            roleIds: user.roleIds
        }))
    }

    /**
     * 将SimpleUserDb转换为SimpleUserResponse
     */
    private mapSimpleUserDbToResponse(users: SimpleUserDb[]): SimpleUserResponse[] {
        return users.map((user) => ({
            id: user.id,
            uuid: user.uuid,
            account: user.account,
            nickname: user.nickname ?? '',
            is_enabled: user.is_enabled,
            last_login: user.last_login,
            created_at: user.created_at
        }))
    }
}

export const userService = new UserService()

export class AuthService {
    private userRepository: UserRepository

    constructor(repository: UserRepository = new UserRepository()) {
        this.userRepository = repository
    }

    /**
     * 用户登录
     */
    async login(account: string, password: string): Promise<LoginResponse> {
        try {
            // 使用新的密码验证方法
            const user = await this.userRepository.verifyPassword(account, password)
            if (!user) {
                throw new Error('账户或者密码不正确')
            }

            // 更新最后登录时间
            this.userRepository.updateLastLogin(user.id)

            // 生成JWT token，包含用户角色信息
            const token = signToken(
                {
                    id: user.id,
                    uuid: user.uuid,
                    account: user.account,
                    role_ids: user.roleIds || []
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
