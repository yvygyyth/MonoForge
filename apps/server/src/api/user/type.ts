/**
 * 用户数据库类型定义
 * 对应数据库表结构
 */

/**
 * 账户表数据库类型
 */
export interface AccountDb {
    /** 账户ID */
    id: number
    /** 用户唯一标识 */
    uuid: string
    /** 账户名 */
    account: string
    /** 创建时间（时间戳） */
    created_at: number
}

/**
 * 用户信息表数据库类型
 */
export interface UserInfoDb {
    /** 用户信息ID */
    id: number
    /** 关联账户ID */
    user_id: number
    /** 密码哈希值 */
    password_hash: string
    /** 昵称 */
    nickname: string | null
    /** 最后登录时间（时间戳） */
    last_login: number | null
    /** 创建时间（时间戳） */
    created_at: number
}

/**
 * 用户角色关系表数据库类型
 */
export interface UserRoleDb {
    /** 关系ID */
    id: number
    /** 用户ID */
    user_id: number
    /** 角色ID */
    role_id: number
}

/**
 * 完整用户数据库类型（关联查询结果）
 * 包含账户、用户信息和角色信息
 */
export interface UserDb extends AccountDb {
    /** 密码哈希值 */
    password_hash: string
    /** 昵称 */
    nickname: string | null
    /** 是否启用 */
    is_enabled: number
    /** 最后登录时间（时间戳） */
    last_login: number | null
    /** 角色ID数组 */
    roleIds: number[]
}

/**
 * 简化用户数据库类型（不包含角色信息）
 */
export interface SimpleUserDb extends AccountDb {
    /** 密码哈希值 */
    password_hash: string
    /** 昵称 */
    nickname: string | null
    /** 是否启用 */
    is_enabled: number
    /** 最后登录时间（时间戳） */
    last_login: number | null
}

/**
 * 用户表插入时的数据类型
 * 用于 INSERT 操作
 */
export interface UserInsertRow {
    /** 用户唯一标识 */
    uuid: string
    /** 账户名 */
    account: string
    /** 密码哈希值 */
    password_hash: string
    /** 昵称 */
    nickname?: string | null
    /** 角色ID数组 */
    roleIds?: number[]
}

/**
 * 用户表更新时的数据类型
 * 用于 UPDATE 操作
 */
export interface UserUpdateRow {
    /** 用户ID */
    id: number
    /** 账户名 */
    account?: string
    /** 密码哈希值（如果更新密码） */
    password_hash?: string
    /** 昵称 */
    nickname?: string | null
    /** 角色ID数组 */
    roleIds?: number[]
}

/**
 * 查询用户参数类型
 */
export interface QueryUsersParams {
    /** 账户名（模糊搜索） */
    account?: string
    /** 昵称（模糊搜索） */
    nickname?: string
    /** 时间范围 [开始时间, 结束时间] */
    timeRange?: [number | null, number | null]
    /** 页码 */
    page?: number
    /** 每页数量 */
    limit?: number
}
