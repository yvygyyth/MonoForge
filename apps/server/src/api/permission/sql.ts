// 建表语句
export const permissionTableSql = `
    -- ==============================
    -- 权限表：树状结构
    -- ==============================
    CREATE TABLE IF NOT EXISTS permissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,       
        code TEXT UNIQUE NOT NULL,                  
        name TEXT NOT NULL,                         
        type INTEGER NOT NULL DEFAULT 2,            
        meta TEXT DEFAULT NULL,                     -- JSON格式，存储method和route等扩展信息
        parent_id INTEGER DEFAULT NULL,             
        access_level INTEGER NOT NULL DEFAULT 1,   
        allowed_access_levels INTEGER NOT NULL DEFAULT 7,  -- 允许的访问级别位掩码，默认7(111)=全部允许
        created_at INTEGER DEFAULT (strftime('%s','now'))
        
        CHECK (id IS NULL OR id != parent_id)
    );
`;

// 索引语句
export const permissionIndexSql = `
    -- ==============================
    -- 索引优化
    -- ==============================
    CREATE INDEX IF NOT EXISTS idx_permissions_code ON permissions(code);
    CREATE INDEX IF NOT EXISTS idx_permissions_parent_id ON permissions(parent_id);
    CREATE INDEX IF NOT EXISTS idx_permissions_type ON permissions(type);
`;
