export const triggerSql = `
    -- ==============================
    -- 禁止删除角色 id=1
    -- ==============================
    CREATE TRIGGER IF NOT EXISTS prevent_delete_admin_role
    BEFORE DELETE ON roles
    FOR EACH ROW
    WHEN OLD.id = 1
    BEGIN
        SELECT RAISE(ABORT, 'Cannot delete role with id=1 (admin role)');
    END;

    -- ==============================
    -- 禁止修改角色 id=1
    -- ==============================
    CREATE TRIGGER IF NOT EXISTS prevent_update_admin_role
    BEFORE UPDATE ON roles
    FOR EACH ROW
    WHEN OLD.id = 1
    BEGIN
        SELECT RAISE(ABORT, 'Cannot update role with id=1 (admin role)');
    END;

    -- ==============================
    -- 禁止删除账户 id=1
    -- ==============================
    CREATE TRIGGER IF NOT EXISTS prevent_delete_account_id_1
    BEFORE DELETE ON accounts
    FOR EACH ROW
    WHEN OLD.id = 1
    BEGIN
        SELECT RAISE(ABORT, 'Cannot delete account with id=1');
    END;

    -- ==============================
    -- 禁止修改 user_roles 表中 user_id=1 的关联角色
    -- ==============================
    CREATE TRIGGER IF NOT EXISTS prevent_update_user_roles_user_id_1
    BEFORE UPDATE ON user_roles
    FOR EACH ROW
    WHEN OLD.user_id = 1
    BEGIN
        SELECT RAISE(ABORT, 'Cannot update user_roles for user_id=1');
    END;

    -- ==============================
    -- 禁止删除 user_roles 表中 user_id=1 的关联角色
    -- ==============================
    CREATE TRIGGER IF NOT EXISTS prevent_delete_user_roles_user_id_1
    BEFORE DELETE ON user_roles
    FOR EACH ROW
    WHEN OLD.user_id = 1
    BEGIN
        SELECT RAISE(ABORT, 'Cannot delete user_roles for user_id=1');
    END;
`;