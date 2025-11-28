import { z } from "zod";
import { commonValidations } from "@/common/utils/commonValidation";

// ==============================
// 基础数据模型（数据库存储类型，必须包含created_at）
// ==============================

// 角色表模型（从数据库查询出来的类型）
export type Role = {
    id: number;
    name: string;
    description?: string | null;
    created_at: number; // 从数据库查询出来必须有创建时间
};

// 角色Schema（用于API文档和验证）
export const RoleSchema = z.object({
    id: z.number(),
    name: z.string(),
    description: z.string().nullable().optional(),
    created_at: z.number(), // API响应中必须有创建时间
});

// 角色权限关系表模型
export type RolePermission = z.infer<typeof RolePermissionSchema>;
export const RolePermissionSchema = z.object({
    id: z.number(),
    role_id: z.number(),
    permission_id: z.number(),
});

// ==============================
// 扩展模型（包含关联数据）
// ==============================

// 带权限列表的角色模型（从数据库查询出来的类型）
export type RoleWithPermissions = {
    id: number;
    name: string;
    description?: string | null;
    created_at: number; // 从数据库查询出来必须有创建时间
    permissionIds?: number[]; // 角色拥有的权限ID列表
};

// 带权限列表的角色Schema（用于API文档）
export const RoleWithPermissionsSchema = z.object({
    id: z.number(),
    name: z.string(),
    description: z.string().nullable().optional(),
    created_at: z.number(), // API响应中必须有创建时间
    permissionIds: z.array(z.number()).optional(), // 角色拥有的权限ID列表
});

// ==============================
// 严格输入类型定义（绝对不包含created_at）
// ==============================

// 角色创建输入类型（绝对不包含created_at和id）
export type CreateRoleInput = {
    name: string;
    description?: string | null;
};

// 角色更新输入类型（包含id，绝对不包含created_at）
export type UpdateRoleInput = {
    id: number;
    name?: string;
    description?: string | null;
};

// ==============================
// API输入验证模式
// ==============================

// 获取单个角色
export const GetRoleSchema = z.object({
    params: z.object({ id: commonValidations.id }),
});

// 获取角色权限
export const GetRolePermissionsSchema = z.object({
    params: z.object({ roleId: commonValidations.id }),
});

// 角色基础字段定义
const roleBaseFields = {
    name: z.string().min(1).max(50),
    description: z.string().max(200).optional(),
    permissionIds: z.array(commonValidations.id).optional(), // 权限ID数组
};

// 创建角色模式 (无id)
const createRoleSchema = z.object(roleBaseFields);

// 更新角色模式 (有id，其他字段可选)
const updateRoleSchema = z.object({
    id: commonValidations.id,
    name: z.string().min(1).max(50).optional(),
    description: z.string().max(200).optional(),
    permissionIds: z.array(commonValidations.id).optional(),
});

// 角色保存验证模式 (使用union自动区分)
export const SaveRoleSchema = z.object({
    body: z.union([
        updateRoleSchema,  // 先检查更新模式（有id）
        createRoleSchema,  // 再检查创建模式（无id）
    ]),
});

export type SaveRoleParams = z.infer<typeof SaveRoleSchema.shape.body>;

// 单独导出创建和更新类型，供TypeScript类型推断使用
export type CreateRoleParams = z.infer<typeof createRoleSchema>;
export type UpdateRoleParams = z.infer<typeof updateRoleSchema>;

// Repository层使用的UPSERT类型 - 所有字段可选，用于UPSERT语法
export type UpsertRoleParams = Partial<CreateRoleParams> & {
    id?: number;
    name?: string;
    description?: string | null;
    permissionIds?: number[];
};


// 分页获取角色验证模式 (POST请求)
export const GetRolesPageSchema = z.object({
    body: z.object({
        keyword: z.string().optional(), // 关键词搜索（name和description）
        time_range: commonValidations.timeRanges, // [开始时间, 结束时间]
        ...commonValidations.pagination.shape,
    }),
});

export type GetRolesPageParams = z.infer<typeof GetRolesPageSchema.shape.body>;

// ==============================
// API响应模式
// ==============================

// 角色列表响应
export const RoleListResponseSchema = z.object({
    roles: z.array(RoleSchema),
    total: z.number(),
});

// 分页角色列表响应
export const RolePageResponseSchema = z.object({
    roles: z.array(RoleWithPermissionsSchema),
    total: z.number(),
    page: z.number(),
    limit: z.number(),
    totalPages: z.number(),
});
