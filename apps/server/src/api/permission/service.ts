import type {
    Permission,
    PermissionNode,
    PermissionTree,
    SavePermissionParams,
    GetPermissionNodesParams,
    GetPermissionsByIdsParams,
    GetPermissionsListParams
} from "@/api/permission/type";
import { PermissionRepository } from "@/api/permission/repository";
import { logger } from "@/server";
import { Events, eventManager } from '@/common/utils/eventManager';
import { getAllowedAccessLevels, downgradeAccessLevel } from "./permissionRules";
export class PermissionService {
    private permissionRepository: PermissionRepository;

    constructor(repository: PermissionRepository = new PermissionRepository()) {
        this.permissionRepository = repository;
    }

    // ==============================
    // 权限相关服务
    // ==============================

    /**
     * 获取权限树
     */
    getPermissionTree(): PermissionTree[] {
        try {
            const allPermissions = this.permissionRepository.findAllPermissions();
            return this.buildPermissionTree(allPermissions);
        } catch (ex) {
            const errorMessage = `Error building permission tree: ${(ex as Error).message}`;
            logger.error(errorMessage);
            throw new Error(errorMessage);
        }
    }

    /**
     * 构建权限树的核心逻辑
     */
    private buildPermissionTree(permissions: Permission[]): PermissionTree[] {
        const permissionMap = new Map<number, PermissionTree>();
        const rootPermissions: PermissionTree[] = [];

        // 将所有权限转换为PermissionTree格式并建立映射
        for (const permission of permissions) {
            const treeNode: PermissionTree = {
                ...permission,
                children: []
            };
            permissionMap.set(permission.id, treeNode);
        }

        // 构建树形结构
        for (const permission of permissions) {
            const treeNode = permissionMap.get(permission.id)!;

            if (permission.parent_id) {
                const parent = permissionMap.get(permission.parent_id);
                if (parent) {
                    parent.children = parent.children || [];
                    parent.children.push(treeNode);
                } else {
                    // 父权限不存在，作为根节点处理
                    rootPermissions.push(treeNode);
                }
            } else {
                // 根权限
                rootPermissions.push(treeNode);
            }
        }

        return rootPermissions;
    }

    /**
     * 获取权限节点（根据parent_id获取子权限或根权限）
     */
    getPermissionNodes(params: GetPermissionNodesParams): PermissionNode[] {
        try {
            // 根据parent_id获取权限节点
            const permissions = this.permissionRepository.getPermissionNodesByParentId(params);

            // 为每个权限节点添加hasChildren属性
            return permissions.map(permission => ({
                ...permission,
                hasChildren: this.permissionRepository.hasChildPermissions(permission.id)
            }));
        } catch (ex) {
            const errorMessage = `Error getting permission nodes: ${(ex as Error).message}`;
            logger.error(errorMessage);
            throw new Error(errorMessage);
        }
    }

    /**
     * 根据ID获取权限
     */
    getPermissionById(id: number): Permission {
        try {
            const permission = this.permissionRepository.findPermissionById(id);
            if (!permission) {
                throw new Error("Permission not found");
            }
            return permission;
        } catch (ex) {
            const errorMessage = `Error finding permission with id ${id}: ${(ex as Error).message}`;
            logger.error(errorMessage);
            throw new Error(errorMessage);
        }
    }

    /**
     * 根据权限代码获取权限
     */
    getPermissionByCode(code: string): Permission | null {
        try {
            return this.permissionRepository.findPermissionByCode(code);
        } catch (ex) {
            const errorMessage = `Error finding permission with code ${code}: ${(ex as Error).message}`;
            logger.error(errorMessage);
            throw new Error(errorMessage);
        }
    }

    /**
     * 校验权限参数（客户端数据限制）
     */
    public validatePermissionParams(params: SavePermissionParams): SavePermissionParams {
        try {
            // 客户端数据校验
            if ('id' in params && params.id) {
                // 更新操作：如果查询type为3，则过滤掉name以外的属性
                const existingPermission = this.permissionRepository.findPermissionById(params.id);
                if (existingPermission && existingPermission.type === 3) {
                    // 如果现有权限类型为3，只保留id、code和name字段，过滤其他属性
                    return {
                        ...existingPermission,
                        id: params.id,
                        name: params.name,
                        access_level: params.access_level
                    } as SavePermissionParams;
                }
            } else {
                // 创建操作：如果type为3，则直接报错
                if ('type' in params && params.type === 3) {
                    throw new Error("Cannot create permission with type 3");
                }
            }

            return params;
        } catch (ex) {
            const errorMessage = `Error validating permission params: ${(ex as Error).message}`;
            throw new Error(errorMessage);
        }
    }

    /**
     * 保存权限（根据是否有id自动判断创建或更新）
     */
    savePermission(params: SavePermissionParams): Permission {
        try {
            // 自动计算allowed_access_levels字段
            const allowedAccessLevels = getAllowedAccessLevels(params);
            params.access_level = downgradeAccessLevel(params.access_level, allowedAccessLevels);

            // 调用repository保存，传入计算好的allowed_access_levels
            const permission = this.permissionRepository.upsertPermission({
                ...params,
                allowed_access_levels: allowedAccessLevels
            });

            eventManager.emit(Events.PERMISSIONS_UPDATED, { permission: permission });
            return permission;
        } catch (ex) {
            const errorMessage = (ex as Error).message;
            logger.error(errorMessage);
            throw new Error(errorMessage);
        }
    }

    /**
     * 删除权限
     */
    deletePermission(id: number): boolean {
        try {
            // 检查权限是否存在
            const permission = this.permissionRepository.findPermissionById(id);
            if (!permission) {
                throw new Error("Permission not found");
            }

            // 检查是否有子权限，如果有则不允许删除
            const hasChildren = this.permissionRepository.hasChildPermissions(id);
            if (hasChildren) {
                throw new Error("请先删除子权限");
            }

            // 删除权限（将子权限的parent_id置空，自动删除相关的角色权限关系）
            const success = this.permissionRepository.deletePermission(id);
            if (!success) {
                throw new Error("Failed to delete permission");
            }
            eventManager.emit(Events.PERMISSIONS_DELETED, { permissionId: id });
            return true;
        } catch (ex) {
            const errorMessage = `Error deleting permission with id ${id}: ${(ex as Error).message}`;
            logger.error(errorMessage);
            throw new Error(errorMessage);
        }
    }

    /**
     * 批量获取权限（根据ID数组）
     */
    getPermissionsByIds(params: GetPermissionsByIdsParams): Permission[] {
        try {
            const { ids } = params;

            // 验证ID数组不为空
            if (!ids || ids.length === 0) {
                throw new Error("Permission IDs array cannot be empty");
            }

            // 获取权限列表
            const permissions = this.permissionRepository.getPermissionsByIds(ids);

            // 检查是否所有权限都存在
            if (permissions.length !== ids.length) {
                const foundIds = permissions.map(p => p.id);
                const missingIds = ids.filter(id => !foundIds.includes(id));
                throw new Error(`Some permissions not found: ${missingIds.join(', ')}`);
            }

            return permissions;
        } catch (ex) {
            const errorMessage = `Error getting permissions by IDs: ${(ex as Error).message}`;
            logger.error(errorMessage);
            throw new Error(errorMessage);
        }
    }

    /**
     * 获取权限列表（支持分页、类型筛选、名称搜索）
     */
    getPermissionsList(params: GetPermissionsListParams) {
        try {
            // 获取权限列表
            return this.permissionRepository.getPermissionsList(params);
        } catch (ex) {
            const errorMessage = `Error getting permissions list: ${(ex as Error).message}`;
            logger.error(errorMessage);
            throw new Error(errorMessage);
        }
    }
}

export const permissionService = new PermissionService();
