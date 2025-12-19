import express, { type Router } from 'express'
import {
    GetPermissionRequestSchema,
    CreatePermissionRouteSchema,
    UpdatePermissionRouteSchema,
    GetPermissionNodesRequestSchema,
    GetPermissionsByIdsRequestSchema,
    UpdatePermissionSortRequestSchema
} from '@zjasjs/types'
import { validateRequest } from '@/common/utils/httpHandlers'
import { permissionController } from './controller'

export const permissionRouter: Router = express.Router()

// ==============================
// 权限相关路由
// ==============================

// 获取完整权限树接口
permissionRouter.get('/tree', permissionController.getPermissionTree)

// 获取权限节点接口（根据pid获取子权限或根权限）
permissionRouter.post(
    '/nodes',
    validateRequest(GetPermissionNodesRequestSchema),
    permissionController.getPermissionNodes
)

// 获取当前用户权限列表（基于token中的角色）
permissionRouter.get('/my-permissions', permissionController.getMyPermissions)

// 根据ID获取单个权限
permissionRouter.get('/:id', validateRequest(GetPermissionRequestSchema), permissionController.getPermission)

// 创建权限接口
permissionRouter.post('/', validateRequest(CreatePermissionRouteSchema), permissionController.createPermission)

// 更新单个节点排序接口
permissionRouter.post(
    '/sort',
    validateRequest(UpdatePermissionSortRequestSchema),
    permissionController.updatePermissionSort
)

// 更新权限接口
permissionRouter.put('/:id', validateRequest(UpdatePermissionRouteSchema), permissionController.updatePermission)

// 删除权限接口
permissionRouter.delete('/:id', validateRequest(GetPermissionRequestSchema), permissionController.deletePermission)

// 批量获取权限接口
permissionRouter.post(
    '/batch',
    validateRequest(GetPermissionsByIdsRequestSchema),
    permissionController.getPermissionsByIds
)

// ==============================
// 权限检查相关路由 (可选，用于前端权限验证)
// ==============================

// 检查用户权限接口
// permissionRouter.post("/check", tokenValidator, validateRequest(CheckPermissionSchema), permissionController.checkPermission);

// 获取当前用户权限列表
// permissionRouter.get("/my-permissions", tokenValidator, permissionController.getMyPermissions);
