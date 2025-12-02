import { TriggerConfig, TriggerEvent, TriggerTiming } from '@/common/utils/db/type'

/**
 * 数据库触发器配置项
 */
export const triggerConfigs: TriggerConfig[] = [
    {
        name: 'prevent_delete_admin_role',
        timing: TriggerTiming.BEFORE,
        event: TriggerEvent.DELETE,
        tableName: 'roles',
        when: 'OLD.id = 1',
        statements: "SELECT RAISE(ABORT, 'Cannot delete role with id=1 (admin role)');"
    },
    {
        name: 'prevent_update_admin_role',
        timing: TriggerTiming.BEFORE,
        event: TriggerEvent.UPDATE,
        tableName: 'roles',
        when: 'OLD.id = 1',
        statements: "SELECT RAISE(ABORT, 'Cannot update role with id=1 (admin role)');"
    },
    {
        name: 'prevent_delete_account_id_1',
        timing: TriggerTiming.BEFORE,
        event: TriggerEvent.DELETE,
        tableName: 'accounts',
        when: 'OLD.id = 1',
        statements: "SELECT RAISE(ABORT, 'Cannot delete account with id=1');"
    },
    {
        name: 'prevent_update_user_roles_user_id_1',
        timing: TriggerTiming.BEFORE,
        event: TriggerEvent.UPDATE,
        tableName: 'user_roles',
        when: 'OLD.user_id = 1',
        statements: "SELECT RAISE(ABORT, 'Cannot update user_roles for user_id=1');"
    },
    {
        name: 'prevent_delete_user_roles_user_id_1',
        timing: TriggerTiming.BEFORE,
        event: TriggerEvent.DELETE,
        tableName: 'user_roles',
        when: 'OLD.user_id = 1',
        statements: "SELECT RAISE(ABORT, 'Cannot delete user_roles for user_id=1');"
    }
]
