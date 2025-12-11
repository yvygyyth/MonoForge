import type { CreateUserRequest } from '@zjasjs/types'

/**
 * 用户数据库类型定义
 * 对应数据库表结构
 */

/**
 * 用户表数据库类型
 */
export interface UserDbBase {
    id: number
    account: string
    email: string | null
    phone: string | null
    created_at: number
    updated_at: number
}

export interface AuthCredentialDb {
    user_id: number
    password_hash: string
    updated_at: number
}

export interface UserProfileDb {
    user_id: number
    nickname: string
    updated_at: number
}

export interface UserRoleDb {
    id: number
    user_id: number
    role_id: number
}

export type InsertUserRow = Omit<CreateUserRequest, 'password'> & {
    password_hash: string
}

/**
 * 用户查询结果类型（数据库直接返回的原始数据）
 * 对应 queryUsersByParams 方法的查询结果
 */
export interface UserQueryResult {
    id: number
    account: string
    email: string | null
    phone: string | null
    created_at: number
    updated_at: number
    is_enabled: number
    nickname: string
    profile_updated_at: number
    role_ids: string | null // GROUP_CONCAT 返回的字符串，逗号分隔
}

export interface UserForPasswordVerification {
    id: number
    account: string
    is_enabled: number
    password_hash: string
}
