// 建表语句
export const userTableSql = `
    -- ==============================
    -- 用户账户表：存储账号信息
    -- ==============================
    CREATE TABLE IF NOT EXISTS accounts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,       
        uuid TEXT UNIQUE NOT NULL,                 
        account TEXT UNIQUE NOT NULL,               
        created_at INTEGER DEFAULT (strftime('%s','now'))
    );

    -- ==============================
    -- 用户信息表：存储密码、登录相关信息
    -- ==============================
    CREATE TABLE IF NOT EXISTS user_info (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,                   
        password_hash TEXT NOT NULL,
        nickname TEXT DEFAULT NULL,                 
        last_login INTEGER DEFAULT NULL,            
        created_at INTEGER DEFAULT (strftime('%s','now')),
        FOREIGN KEY (user_id) REFERENCES accounts(id) ON DELETE CASCADE
    );

    -- ==============================
    -- 用户-角色关系表：一个用户可分配多个角色
    -- ==============================
    CREATE TABLE IF NOT EXISTS user_roles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,                   
        role_id INTEGER NOT NULL,                   
        FOREIGN KEY (user_id) REFERENCES accounts(id) ON DELETE CASCADE,
        FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
        UNIQUE(user_id, role_id)
    );
`;

// 索引语句
export const userIndexSql = `
    -- ==============================
    -- 索引优化
    -- ==============================
    CREATE INDEX IF NOT EXISTS idx_user_info_user_id ON user_info(user_id);
    CREATE INDEX IF NOT EXISTS idx_user_info_last_login ON user_info(last_login);

    CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles(user_id);
    CREATE INDEX IF NOT EXISTS idx_user_roles_role_id ON user_roles(role_id);

    CREATE UNIQUE INDEX IF NOT EXISTS idx_accounts_account_unique ON accounts(account);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_accounts_uuid_unique ON accounts(uuid);
`;
