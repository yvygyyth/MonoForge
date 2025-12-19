import type { Request, RequestHandler, Response } from 'express'
import { StatusCodes } from 'http-status-codes'
import { permissionService } from '@/api/permission/service'
import { ServiceResponse } from '@/common/models/serviceResponse'
import type {
    CreatePermissionRequest,
    UpdatePermissionRequest,
    GetPermissionNodesRequest,
    GetPermissionsByIdsRequest,
    UpdatePermissionSortRequest
} from '@zjasjs/types'

class PermissionController {
    // ==============================
    // 权限相关控制器
    // ==============================

    /**
     * 获取完整权限树
     */
    public getPermissionTree: RequestHandler = async (_req: Request, res: Response) => {
        try {
            const tree = permissionService.getPermissionTree()
            const serviceResponse = ServiceResponse.success('权限树获取成功', tree)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 获取权限节点（根据pid获取子权限或根权限）
     */
    public getPermissionNodes: RequestHandler = async (req: Request, res: Response) => {
        try {
            const params: GetPermissionNodesRequest = req.body
            const result = permissionService.getPermissionNodes(params)
            const serviceResponse = ServiceResponse.success('权限节点获取成功', result)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 根据ID获取单个权限
     */
    public getPermission: RequestHandler = async (req: Request, res: Response) => {
        try {
            const id = Number.parseInt(req.params.id as string, 10)
            const permission = permissionService.getPermissionById(id)
            const serviceResponse = ServiceResponse.success('权限获取成功', permission)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 创建权限接口
     */
    public createPermission: RequestHandler = async (req: Request, res: Response) => {
        try {
            const permissionData: CreatePermissionRequest = req.body

            // 客户端数据校验
            const validatedPermissionData = permissionService.validateCreatePermissionParams(permissionData)
            const permission = permissionService.createPermission(validatedPermissionData)

            const serviceResponse = ServiceResponse.success('权限创建成功', permission)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 更新权限接口
     */
    public updatePermission: RequestHandler = async (req: Request, res: Response) => {
        try {
            const id = Number.parseInt(req.params.id as string, 10)
            const permissionData: UpdatePermissionRequest = req.body

            // 客户端数据校验
            const validatedPermissionData = permissionService.validateUpdatePermissionParams({
                ...permissionData,
                id
            })
            const permission = permissionService.updatePermission(validatedPermissionData)

            const serviceResponse = ServiceResponse.success('权限更新成功', permission)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 删除权限
     */
    public deletePermission: RequestHandler = async (req: Request, res: Response) => {
        try {
            const id = Number.parseInt(req.params.id as string, 10)
            const result = permissionService.deletePermission(id)
            const serviceResponse = ServiceResponse.success('权限删除成功', result)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 批量获取权限（根据ID数组）
     */
    public getPermissionsByIds: RequestHandler = async (req: Request, res: Response) => {
        try {
            const params: GetPermissionsByIdsRequest = req.body
            const permissions = permissionService.getPermissionsByIds(params.ids)
            const serviceResponse = ServiceResponse.success('权限批量获取成功', permissions)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 获取当前用户所有权限（根据 token 中的角色）
     * 包括：1. 角色绑定的权限 2. 所有公开和登录权限（PUBLIC 和 PROTECTED）
     * 使用一次数据库查询，性能更优
     */
    public getMyPermissions: RequestHandler = async (_req: Request, res: Response) => {
        try {
            const user = res.locals.user
            if (!user) {
                const serviceResponse = ServiceResponse.failure('未授权', null, StatusCodes.UNAUTHORIZED)
                return res.status(serviceResponse.code).send(serviceResponse)
            }

            const roleIds = Array.isArray(user.role_ids) ? user.role_ids : []

            // 一次性获取角色权限和公开/登录权限（已去重）
            const permissions = permissionService.getMyPermissions(roleIds)

            const serviceResponse = ServiceResponse.success('权限列表获取成功', permissions)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 更新单个节点排序
     */
    public updatePermissionSort: RequestHandler = async (req: Request, res: Response) => {
        try {
            const params: UpdatePermissionSortRequest = req.body
            const result = permissionService.updatePermissionSort(params)

            const serviceResponse = ServiceResponse.success('权限排序更新成功', result)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }
}

export const permissionController = new PermissionController()
