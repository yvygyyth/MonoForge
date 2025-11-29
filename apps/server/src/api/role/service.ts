import type {
    Role,
    RoleWithPermissions,
    SaveRoleParams,
    GetRolesPageParams
} from "@/api/role/model";
import type { PaginatedResult } from "@/common/utils/queryBuilder";
import type { PermissionAny } from "@/api/permission/model";
import { permissionService } from "@/api/permission/service";
import { RoleRepository } from "@/api/role/repository";
import { logger } from "@/server";
import { Events, eventManager } from '@/common/utils/eventManager';

export class RoleService {
    private roleRepository: RoleRepository;

    constructor(repository: RoleRepository = new RoleRepository()) {
        this.roleRepository = repository;
    }

    // ==============================
    // 角色相关服务
    // ==============================

    /**
     * 获取所有角色（不包含权限信息）
     */
    getAllRoles(): Role[] {
        try {
            return this.roleRepository.findAllRoles();
        } catch (ex) {
            const errorMessage = `Error finding all roles: ${(ex as Error).message}`;
            logger.error(errorMessage);
            throw new Error(errorMessage);
        }
    }

    /**
     * 分页获取角色（包含权限信息）
     */
    queryRoles(params: GetRolesPageParams): PaginatedResult<RoleWithPermissions> {
        return this.roleRepository.queryRolesByParams(params);
    }

    /**
     * 根据ID获取角色
     */
    getRoleById(id: number): RoleWithPermissions | null {
        try {
            return this.roleRepository.findRoleWithPermissionsById(id)
        } catch (ex) {
            const errorMessage = `Error finding role with id ${id}: ${(ex as Error).message}`;
            logger.error(errorMessage);
            throw new Error(errorMessage);
        }
    }

    /**
     * 保存角色（根据是否有id自动判断创建或更新）
     */
    saveRole(params: SaveRoleParams): Role {
        try {
            const { permissionIds, ...restParams } = params;
            const role = this.roleRepository.upsertRole(restParams);

            // 处理权限授权（覆盖模式）
            // 只要permissionIds字段存在（不管是空数组还是有元素），都需要设置权限
            if (permissionIds !== undefined) {
                this.roleRepository.setRolePermissions(role.id, permissionIds);
            }

            // 更新角色权限内存缓存
            eventManager.emit(Events.ROLES_UPDATED, { role: role });

            return role;
        } catch (ex) {
            const errorMessage = `Error saving role: ${(ex as Error).message}`;
            throw new Error(errorMessage);
        }
    }

    /**
     * 删除角色
     */
    deleteRole(id: number): boolean {
        try {
            // 删除角色（会自动删除相关的角色权限关系，因为有外键约束）
            const success = this.roleRepository.deleteRole(id);
            if (!success) {
                throw new Error("Failed to delete role");
            }

            // 更新角色权限内存缓存
            eventManager.emit(Events.ROLES_DELETED, { roleId: id });

            return true;
        } catch (ex) {
            const errorMessage = `Error deleting role with id ${id}: ${(ex as Error).message}`;
            logger.error(errorMessage);
            throw new Error(errorMessage);
        }
    }

    // ==============================
    // 角色权限关系管理
    // ==============================


    /**
     * 获取角色的权限列表（完整信息）
     */
    getRolePermissions(roleId: number): PermissionAny[] {
        try {
            // 检查角色是否存在
            const role = this.roleRepository.findRoleById(roleId);
            if (!role) {
                throw new Error("Role not found");
            }

            // 获取权限ID列表
            const permissionIds = this.roleRepository.getRolePermissionIds(roleId);

            // 如果没有权限，返回空数组
            if (permissionIds.length === 0) {
                return [];
            }

            // 获取权限完整信息
            return permissionService.getPermissionsByIds({ ids: permissionIds });
        } catch (ex) {
            const errorMessage = `Error getting role permissions for role ${roleId}: ${(ex as Error).message}`;
            logger.error(errorMessage);
            throw new Error(errorMessage);
        }
    }

    /**
     * 根据多个角色ID获取所有权限ID数组
     */
    getPermissionIdsByRoleIds(roleIds: number[]): number[] {
        try {
            if (roleIds.length === 0) {
                return [];
            }

            // 验证所有角色是否存在
            const existingRoles = this.roleRepository.findAllRoles();
            const existingRoleIds = existingRoles.map(role => role.id);
            const invalidRoleIds = roleIds.filter(id => !existingRoleIds.includes(id));

            if (invalidRoleIds.length > 0) {
                throw new Error(`Roles not found: ${invalidRoleIds.join(', ')}`);
            }

            // 获取所有角色的权限ID数组
            return this.roleRepository.getPermissionIdsByRoleIds(roleIds);
        } catch (ex) {
            const errorMessage = `Error getting permission IDs for roles ${roleIds.join(', ')}: ${(ex as Error).message}`;
            logger.error(errorMessage);
            throw new Error(errorMessage);
        }
    }

    /**
     * 设置角色权限
     */
    setRolePermissions(roleId: number, permissionIds: number[]): boolean {
        return this.roleRepository.setRolePermissions(roleId, permissionIds);
    }
}

export const roleService = new RoleService();
