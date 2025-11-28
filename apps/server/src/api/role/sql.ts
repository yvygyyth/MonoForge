// 建表语句
export const roleTableSql = `
    -- ==============================
    -- 角色表：定义角色
    -- ==============================
    CREATE TABLE IF NOT EXISTS roles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,       
        name TEXT NOT NULL,                         
        description TEXT DEFAULT NULL,              
        created_at INTEGER DEFAULT (strftime('%s','now'))
    );

    -- ==============================
    -- 角色-权限关系表：一个角色拥有多个权限
    -- ==============================
    CREATE TABLE IF NOT EXISTS role_permissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        role_id INTEGER NOT NULL,                   
        permission_id INTEGER NOT NULL,             
        FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
        FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE,
        UNIQUE(role_id, permission_id)
    );
`;

// 索引语句
export const roleIndexSql = `
    -- ==============================
    -- 索引优化
    -- ==============================
    CREATE INDEX IF NOT EXISTS idx_role_permissions_role_id ON role_permissions(role_id);
    CREATE INDEX IF NOT EXISTS idx_role_permissions_permission_id ON role_permissions(permission_id);
`;
