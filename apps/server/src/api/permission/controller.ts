import type { Request, RequestHandler, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { permissionService } from "@/api/permission/service";
import { ServiceResponse } from "@/common/models/serviceResponse";
import type {
    SavePermissionParams,
    GetPermissionNodesParams,
    GetPermissionsByIdsParams
} from "@/api/permission/model";

class PermissionController {

    // ==============================
    // 权限相关控制器
    // ==============================

    /**
     * 获取完整权限树
     */
    public getPermissionTree: RequestHandler = async (_req: Request, res: Response) => {
        try {
            const tree = permissionService.getPermissionTree();
            const serviceResponse = ServiceResponse.success("权限树获取成功", tree);
            res.status(serviceResponse.code).send(serviceResponse);
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
            res.status(serviceResponse.code).send(serviceResponse);
        }
    };

    /**
     * 获取权限节点（根据parent_id获取子权限或根权限）
     */
    public getPermissionNodes: RequestHandler = async (req: Request, res: Response) => {
        try {
            const params: GetPermissionNodesParams = req.body;
            const result = permissionService.getPermissionNodes(params);
            const serviceResponse = ServiceResponse.success("权限节点获取成功", result);
            res.status(serviceResponse.code).send(serviceResponse);
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
            res.status(serviceResponse.code).send(serviceResponse);
        }
    };

    /**
     * 根据ID获取单个权限
     */
    public getPermission: RequestHandler = async (req: Request, res: Response) => {
        try {
            const id = Number.parseInt(req.params.id as string, 10);
            const permission = permissionService.getPermissionById(id);
            const serviceResponse = ServiceResponse.success("权限获取成功", permission);
            res.status(serviceResponse.code).send(serviceResponse);
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
            res.status(serviceResponse.code).send(serviceResponse);
        }
    };

    /**
     * 权限保存接口 (根据是否有id自动判断创建或更新)
     */
    public savePermission: RequestHandler = async (req: Request, res: Response) => {
        try {
            const permissionData: SavePermissionParams = req.body;

            // 客户端数据校验
            const validatedPermissionData = permissionService.validatePermissionParams(permissionData);
            const permission = permissionService.savePermission(validatedPermissionData);

            const message = ('id' in permissionData && permissionData.id) ? "权限更新成功" : "权限创建成功";
            const serviceResponse = ServiceResponse.success(message, permission);
            res.status(serviceResponse.code).send(serviceResponse);
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
            res.status(serviceResponse.code).send(serviceResponse);
        }
    };

    /**
     * 删除权限
     */
    public deletePermission: RequestHandler = async (req: Request, res: Response) => {
        try {
            const id = Number.parseInt(req.params.id as string, 10);
            const result = permissionService.deletePermission(id);
            const serviceResponse = ServiceResponse.success("权限删除成功", result);
            res.status(serviceResponse.code).send(serviceResponse);
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
            res.status(serviceResponse.code).send(serviceResponse);
        }
    };

    /**
     * 批量获取权限（根据ID数组）
     */
    public getPermissionsByIds: RequestHandler = async (req: Request, res: Response) => {
        try {
            const params: GetPermissionsByIdsParams = req.body;
            const permissions = permissionService.getPermissionsByIds(params);
            const serviceResponse = ServiceResponse.success("权限批量获取成功", permissions);
            res.status(serviceResponse.code).send(serviceResponse);
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
            res.status(serviceResponse.code).send(serviceResponse);
        }
    };
}

export const permissionController = new PermissionController();
