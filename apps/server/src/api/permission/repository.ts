import type { UpdatePermissionRequest, GetPermissionNodesRequest, GetPermissionsListRequest } from '@zjasjs/types'
import { QueryBuilder, type PaginatedResult } from '@/common/utils/db/queryBuilder'
import { db } from '@/db'
import type { PermissionDb, PermissionInsertRow } from './type'

export class PermissionRepository {
    /**
     * 获取所有权限
     */
    findAllPermissions(): PermissionDb[] {
        const rows = new QueryBuilder<PermissionDb>(db, 'permissions')
            .select('*')
            .orderBy('pid ASC', 'sort ASC', 'id ASC')
            .execute()

        return rows
    }

    /**
     * 根据pid获取权限节点
     */
    getPermissionNodesByParentId(params: GetPermissionNodesRequest): PermissionDb[] {
        const queryBuilder = new QueryBuilder<PermissionDb>(db, 'permissions')

        // 如果pid未传，则查询根节点（pid为null）
        if (params.pid === undefined) {
            queryBuilder.where('pid IS NULL')
        } else {
            queryBuilder.eq('pid', params.pid)
        }

        const rows = queryBuilder.orderBy('sort ASC', 'id ASC').execute()
        return rows
    }

    /**
     * 检查权限是否有子权限
     */
    hasChildPermissions(permissionId: number): boolean {
        const stmt = db.prepare('SELECT COUNT(*) as count FROM permissions WHERE pid = ?')
        const result = stmt.get(permissionId) as { count: number }
        return result.count > 0
    }

    /**
     * 根据ID查找权限
     */
    findPermissionById(id: number): PermissionDb | null {
        const data = new QueryBuilder<PermissionDb>(db, 'permissions').select('*').eq('id', id).execute()

        return data[0] ? data[0] : null
    }

    /**
     * 根据权限ID数组获取权限列表
     */
    getPermissionsByIds(ids: number[]): PermissionDb[] {
        if (ids.length === 0) return []

        const data = new QueryBuilder<PermissionDb>(db, 'permissions').select('*').in('id', ids).execute()

        return data
    }

    /**
     * 获取权限列表（支持分页、类型筛选、名称搜索）
     */
    getPermissionsList(params: GetPermissionsListRequest): PaginatedResult<PermissionDb> {
        const { page, limit } = params
        const results = new QueryBuilder<PermissionDb>(db, 'permissions')
            .eq('type', params.type)
            .like('name', params.name)
            .eq('access_level', params.access_level)
            .orderBy('pid ASC', 'sort ASC', 'id ASC')
            .paginate(page, limit)

        return results
    }

    /**
     * 创建权限
     * allowed_access_levels 字段必须由调用方提供
     */
    createPermission(params: PermissionInsertRow): PermissionDb {
        // 构建 meta JSON 对象
        const metaObj: any = {}
        if (params.meta) {
            Object.assign(metaObj, params.meta)
        }
        const metaJson = Object.keys(metaObj).length > 0 ? JSON.stringify(metaObj) : null

        // 如果没有提供 sort，则查询同父节点下的最大 sort 值 + 1
        let sortValue = params.sort
        if (sortValue === undefined) {
            const pidValue = params.pid || null
            let result: { max_sort: number }
            if (pidValue === null) {
                const maxSortStmt = db.prepare(`
                    SELECT COALESCE(MAX(sort), -1) as max_sort 
                    FROM permissions 
                    WHERE pid IS NULL
                `)
                result = maxSortStmt.get() as { max_sort: number }
            } else {
                const maxSortStmt = db.prepare(`
                    SELECT COALESCE(MAX(sort), -1) as max_sort 
                    FROM permissions 
                    WHERE pid = ?
                `)
                result = maxSortStmt.get(pidValue) as { max_sort: number }
            }
            sortValue = result.max_sort + 1
        }

        const stmt = db.prepare(`
            INSERT INTO permissions (id, name, type, meta, pid, sort, access_level, allowed_access_levels)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            RETURNING *
        `)

        const row = stmt.get(
            null,
            params.name,
            params.type,
            metaJson,
            params.pid || null,
            sortValue,
            params.access_level,
            params.allowed_access_levels
        ) as PermissionDb

        return row
    }

    /**
     * 更新权限
     * 直接更新 name, type, meta, pid, access_level 字段
     */
    updatePermission(params: UpdatePermissionRequest): PermissionDb {
        // 构建 meta JSON 对象
        const metaObj: any = {}
        if (params.meta) {
            Object.assign(metaObj, params.meta)
        }
        const metaJson = Object.keys(metaObj).length > 0 ? JSON.stringify(metaObj) : null

        // 如果提供了 sort，则更新；否则保持原值
        const currentPermission = this.findPermissionById(params.id)
        const sortValue = params.sort !== undefined ? params.sort : (currentPermission?.sort ?? 0)

        const stmt = db.prepare(`
            UPDATE permissions
            SET name = ?,
                type = ?,
                meta = ?,
                pid = ?,
                sort = ?,
                access_level = ?
            WHERE id = ?
            RETURNING *
        `)

        const row = stmt.get(
            params.name,
            params.type,
            metaJson,
            params.pid,
            sortValue,
            params.access_level,
            params.id
        ) as PermissionDb

        return row
    }
    /**
     * 删除权限（将子权限的pid置空，删除相关的角色权限关系）
     */
    deletePermission(id: number): boolean {
        const transaction = db.transaction(() => {
            // 1. 将子权限的 pid 置空
            db.prepare(`UPDATE permissions SET pid = NULL WHERE pid = ?`).run(id)

            // 2. 删除权限本身，role_permissions 会自动级联删除
            const result = db.prepare(`DELETE FROM permissions WHERE id = ?`).run(id)

            return result.changes > 0
        })

        try {
            return transaction()
        } catch (error) {
            console.error('Delete permission failed:', error)
            return false
        }
    }

    /**
     * 根据pid获取兄弟节点（排除指定节点）
     * @param pid 父节点ID（null表示根节点）
     * @param excludeId 要排除的节点ID（可选）
     */
    getSiblingsByPid(pid: number | null, excludeId?: number): Array<{ id: number; sort: number }> {
        // 复用 getPermissionNodesByParentId 方法
        const nodes = this.getPermissionNodesByParentId({
            pid: pid === null ? undefined : pid
        })

        // 过滤掉要排除的节点，并只返回 id 和 sort
        return nodes
            .filter((node) => excludeId === undefined || node.id !== excludeId)
            .map((node) => ({ id: node.id, sort: node.sort }))
    }

    /**
     * 更新节点的pid和sort
     * @param id 节点ID
     * @param pid 新的父节点ID（null表示根节点）
     * @param sort 新的排序值
     */
    updatePermissionPidAndSort(id: number, pid: number | null, sort: number): PermissionDb {
        const stmt = db.prepare(`
            UPDATE permissions 
            SET pid = ?, sort = ? 
            WHERE id = ?
            RETURNING *
        `)

        const result = stmt.get(pid, sort, id) as PermissionDb
        if (!result) {
            throw new Error('节点不存在')
        }

        return result
    }

    /**
     * 批量更新节点的sort值（用于重新分配排序）
     * @param updates 要更新的节点数组，包含id和新的sort值
     */
    batchUpdateSort(updates: Array<{ id: number; sort: number }>): void {
        const stmt = db.prepare(`UPDATE permissions SET sort = ? WHERE id = ?`)
        for (const update of updates) {
            stmt.run(update.sort, update.id)
        }
    }
}

export const permissionRepository = new PermissionRepository()
