import type { Request, Response, NextFunction } from "express";
import type { VerifiedPayload } from "@/common/utils/token";
import { permissionMapper } from "@/services/permissionMapper";
import { logger } from "@/server";
import { ServiceResponse } from "@/common/models/serviceResponse";

/**
 * 权限验证中间件
 * 基于权限映射器进行高性能权限验证
 */
export function permissionValidator(req: Request, res: Response, next: NextFunction) {
    try {
        const { user } = res.locals as { user: VerifiedPayload };

        if (!user) {
            return next();
        }

        const { id: userId, role_ids } = user;
        // 使用权限映射器进行高性能权限检查
        const permissionIds = permissionMapper.getPermissionId(req.method, req.originalUrl);
        if (permissionMapper.isProtectedPermission(permissionIds)) {
            return next();
        }

        const hasPermission = permissionMapper.hasPermission(role_ids, permissionIds);

        if (!hasPermission) {
            const serviceResponse = ServiceResponse.failure("权限不足，无法访问此资源", null, 403);
            return res.status(serviceResponse.code).json(serviceResponse);
        }

        next();

    } catch (error) {
        logger.error(`权限验证中间件执行失败: ${error}`);
        const serviceResponse = ServiceResponse.failure("权限验证过程中发生错误", null, 500);
        return res.status(serviceResponse.code).json(serviceResponse);
    }
}