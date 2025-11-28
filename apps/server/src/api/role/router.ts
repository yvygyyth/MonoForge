import express, { type Router } from "express";
import {
    GetRoleSchema,
    SaveRoleSchema,
    GetRolesPageSchema,
    GetRolePermissionsSchema
} from "@/api/role/model";
import { validateRequest } from "@/common/utils/httpHandlers";
import { roleController } from "./controller";

export const roleRouter: Router = express.Router();

// ==============================
// 角色相关路由
// ==============================

// 角色列表接口 (全部角色，不带权限信息)
roleRouter.get("/all", roleController.getAllRoles);

// 分页获取角色接口 (包含权限信息，支持搜索和筛选)
roleRouter.post("/query", validateRequest(GetRolesPageSchema), roleController.queryRoles);

// 根据ID获取单个角色
roleRouter.get("/:id", validateRequest(GetRoleSchema), roleController.getRole);

// 角色保存接口 (根据是否有id自动判断创建或更新)
roleRouter.post("/save", validateRequest(SaveRoleSchema), roleController.saveRole);

// 删除角色接口
roleRouter.delete("/:id", validateRequest(GetRoleSchema), roleController.deleteRole);

// ==============================
// 角色权限管理路由
// ==============================

// 获取角色的权限列表（完整信息）
roleRouter.get("/:roleId/permissions", validateRequest(GetRolePermissionsSchema), roleController.getRolePermissions);
