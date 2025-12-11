export const userTableSql = `
    -- ==============================
    -- 用户基础表：存储账号及联系方式
    -- ==============================
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        account TEXT UNIQUE NOT NULL,
        email TEXT DEFAULT NULL,
        phone TEXT DEFAULT NULL,
        created_at INTEGER DEFAULT (strftime('%s','now')),
        updated_at INTEGER DEFAULT (strftime('%s','now'))
    );

    -- ==============================
    -- 认证表：存储密码、登录相关信息
    -- ==============================
    CREATE TABLE IF NOT EXISTS auth_credentials (
        user_id INTEGER PRIMARY KEY NOT NULL,
        password_hash TEXT NOT NULL,
        updated_at INTEGER DEFAULT (strftime('%s','now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- ==============================
    -- 用户资料表
    -- ==============================
    CREATE TABLE IF NOT EXISTS user_profile (
        user_id INTEGER PRIMARY KEY NOT NULL,
        nickname TEXT DEFAULT NULL,
        updated_at INTEGER DEFAULT (strftime('%s','now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- ==============================
    -- 用户-角色关系表：一个用户可分配多个角色
    -- ==============================
    CREATE TABLE IF NOT EXISTS user_roles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        role_id INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
        UNIQUE(user_id, role_id)
    );
`

export const userIndexSql = `
    -- ==============================
    -- 索引优化
    -- ==============================
    CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles(user_id);
    CREATE INDEX IF NOT EXISTS idx_user_roles_role_id ON user_roles(role_id);

    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_account_unique ON users(account);
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
`
