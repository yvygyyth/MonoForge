import type { Request, RequestHandler, Response } from 'express'
import { StatusCodes } from 'http-status-codes'
import { roleService } from '@/api/role/service'
import { ServiceResponse } from '@/common/models/serviceResponse'
import type { CreateRoleRequest, UpdateRoleRequest, GetRolesPageRequest } from '@zjasjs/types'

class RoleController {
    // ==============================
    // 角色相关控制器
    // ==============================

    /**
     * 获取所有角色 (不带权限信息)
     */
    public getAllRoles: RequestHandler = async (_req: Request, res: Response) => {
        try {
            const roles = roleService.getAllRoles()
            const serviceResponse = ServiceResponse.success('角色列表获取成功', roles)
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
     * 分页获取角色（包含权限信息）
     */
    public queryRoles: RequestHandler = async (req: Request, res: Response) => {
        try {
            const params: GetRolesPageRequest = req.body
            const result = roleService.queryRoles(params)
            const serviceResponse = ServiceResponse.success('查询成功', result.data, 200, result.total)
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
     * 根据ID获取单个角色
     */
    public getRole: RequestHandler = async (req: Request, res: Response) => {
        try {
            const id = +req.params.id
            const role = roleService.getRoleById(id)
            const serviceResponse = ServiceResponse.success('角色获取成功', role)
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
     * 创建角色接口
     */
    public createRole: RequestHandler = async (req: Request, res: Response) => {
        try {
            const roleData: CreateRoleRequest = req.body
            const role = roleService.createRole(roleData)

            const serviceResponse = ServiceResponse.success('角色创建成功', role)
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
     * 更新角色接口
     */
    public updateRole: RequestHandler = async (req: Request, res: Response) => {
        try {
            const id = Number.parseInt(req.params.id as string, 10)
            const roleData: Omit<UpdateRoleRequest, 'id'> = req.body

            const role = roleService.updateRole({
                ...roleData,
                id
            })

            const serviceResponse = ServiceResponse.success('角色更新成功', role)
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
     * 删除角色
     */
    public deleteRole: RequestHandler = async (req: Request, res: Response) => {
        try {
            const id = Number.parseInt(req.params.id as string, 10)
            const result = roleService.deleteRole(id)
            const serviceResponse = ServiceResponse.success('角色删除成功', result)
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

    // ==============================
    // 角色权限管理控制器
    // ==============================

    /**
     * 获取角色的权限列表（完整信息）
     */
    public getRolePermissions: RequestHandler = async (req: Request, res: Response) => {
        try {
            const roleId = Number.parseInt(req.params.roleId as string, 10)
            const permissions = roleService.getRolePermissions(roleId)
            const serviceResponse = ServiceResponse.success('角色权限获取成功', permissions)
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

export const roleController = new RoleController()
