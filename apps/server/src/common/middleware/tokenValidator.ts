import type { Request, Response, NextFunction } from "express";
import { StatusCodes } from "http-status-codes";
import { TokenVerificationError, verifyToken } from "@/common/utils/token";
import { ServiceResponse } from "@/common/models/serviceResponse";
import { permissionMapper } from "@/services/permissionMapper";
import { secretsMapper, SecretKey } from "@/services/secretsMapper";
/**
 * 前置 token 校验中间件
 */
export function tokenValidator(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers["authorization"] as string | undefined;

    const permissionIds = permissionMapper.getPermissionId(req.method, req.originalUrl);
    if (permissionMapper.isPublicPermission(permissionIds)) {
        return next();
    }

    if (!authHeader) {
        const serviceResponse = ServiceResponse.failure("Missing Authorization header", null, StatusCodes.UNAUTHORIZED);
        return res.status(serviceResponse.code).send(serviceResponse);
    }

    const [scheme, credentials] = authHeader.split(" ");
    if (!scheme || scheme.toLowerCase() !== "bearer" || !credentials) {
        const serviceResponse = ServiceResponse.failure("Invalid Authorization header", null, StatusCodes.UNAUTHORIZED);
        return res.status(serviceResponse.code).send(serviceResponse);
    }

    try {
        const payload = verifyToken(credentials);
        res.locals.user = payload;
        return next();
    } catch (err) {
        if (err instanceof TokenVerificationError) {
            const message = err.kind === "EXPIRED" ? "Token expired" : "Invalid token";
            const serviceResponse = ServiceResponse.failure(message, null, StatusCodes.UNAUTHORIZED);
            return res.status(serviceResponse.code).send(serviceResponse);
        }
        const serviceResponse = ServiceResponse.failure("Unauthorized", null, StatusCodes.UNAUTHORIZED);
        return res.status(serviceResponse.code).send(serviceResponse);
    }
}
