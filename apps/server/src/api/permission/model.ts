import { z } from 'zod'
import { commonValidations } from '@/common/utils/commonValidation'

// 权限类型
export enum PermissionType {
    MENU = 1,
    MODULE = 2,
    API = 3,
    ELEMENT = 4
}

// 访问级别
export enum AccessLevel {
    PUBLIC = 1, // 公开：无需token即可访问
    PROTECTED = 2, // 保护：需要合法token，但不需要特定权限
    PRIVATE = 4 // 私有：需要用户有对应权限才能访问
}

// 接口类型
export enum Method {
    GET = 'GET',
    POST = 'POST',
    PUT = 'PUT',
    DELETE = 'DELETE'
}

// ==============================
// 基础数据模型（数据库存储类型，必须包含created_at）
// ==============================

// Meta信息Schema（存储method和route等扩展信息）
// API 字段类型
export const PermissionMetaApiSchema = z.object({
    method: z.string(),
    route: z.string()
})

// UI 字段类型
export const PermissionMetaUiSchema = z.object({
    icon: z.string(),
    hidden: z.boolean(),
    sort: z.number(),
    keepAlive: z.boolean()
})

// Extra 扩展类型
export const PermissionMetaExtraSchema = z.record(z.any())

// meta 可以是多种类型
export const PermissionMetaSchema = z.union([
    PermissionMetaApiSchema,
    PermissionMetaUiSchema,
    PermissionMetaExtraSchema
])

// Permission 基础 Schema
export const PermissionSchema = z.object({
    id: z.number(),
    name: z.string(),
    type: z.nativeEnum(PermissionType), // 1=menu,2=page,3=api,4=button...
    parent_id: z.number().nullable().optional(),
    access_level: z.nativeEnum(AccessLevel),
    allowed_access_levels: z.nativeEnum(AccessLevel),
    meta: PermissionMetaSchema.optional(), // 泛型 meta
    created_at: z.number()
})

// 泛型 Permission 类型
export type Permission<TMeta = z.infer<typeof PermissionMetaSchema>> = Omit<
    z.infer<typeof PermissionSchema>,
    'meta'
> & {
    meta?: TMeta
}

// API 权限类型（默认类型，用于后台服务校验）
export type PermissionApi = Permission<z.infer<typeof PermissionMetaApiSchema>>

// 通用权限类型（向后兼容，meta 可以是任意类型）
export type PermissionAny = Permission<z.infer<typeof PermissionMetaSchema>>

// 权限节点Schema（包含是否有子节点信息）
export const PermissionNodeSchema = PermissionSchema.extend({
    hasChildren: z.boolean() // 是否有子节点
})

// 权限节点模型（包含是否有子节点信息）
export type PermissionNode<TMeta = z.infer<typeof PermissionMetaSchema>> = Permission<TMeta> & {
    hasChildren: boolean
}

// API 权限节点类型
export type PermissionNodeApi = PermissionNode<z.infer<typeof PermissionMetaApiSchema>>

// ==============================
// 扩展模型（包含关联数据）
// ==============================

// 带子权限的权限模型（权限树结构，从数据库查询出来的类型）
export type PermissionBase<TMeta = z.infer<typeof PermissionMetaSchema>> = Permission<TMeta>
export type PermissionTree<TMeta = z.infer<typeof PermissionMetaSchema>> = Permission<TMeta> & {
    children: PermissionTree<TMeta>[]
}

// API 权限树类型
export type PermissionTreeApi = PermissionTree<z.infer<typeof PermissionMetaApiSchema>>

// 递归权限树
export const PermissionTreeSchema: z.ZodType<PermissionTree> = z.lazy(() =>
    PermissionSchema.extend({
        children: z.array(PermissionTreeSchema)
    })
)

// ==============================
// 严格输入类型定义（绝对不包含created_at）
// ==============================

// 权限创建输入类型（客户端输入，不包含服务端自动生成的字段）
export const CreatePermissionInputSchema = PermissionSchema.omit({
    id: true,
    allowed_access_levels: true, // 服务端自动生成，客户端不能设置
    created_at: true
})

// 权限创建输入类型
export type CreatePermissionInput = z.infer<typeof CreatePermissionInputSchema>

// 权限更新输入类型（客户端输入，不包含服务端自动生成的字段）
export const UpdatePermissionInputSchema = PermissionSchema.omit({
    allowed_access_levels: true, // 服务端自动生成，客户端不能修改
    created_at: true
})

// 权限更新输入类型
export type UpdatePermissionInput = z.infer<typeof UpdatePermissionInputSchema>

export type SavePermissionInput<T extends { id?: number } = { id?: number }> = T extends { id: number }
    ? UpdatePermissionInput
    : CreatePermissionInput

// ==============================
// API输入验证模式
// ==============================

// 获取单个权限
export const GetPermissionSchema = z.object({
    params: z.object({ id: commonValidations.id })
})

// 权限保存验证模式 (使用union自动区分)
export const SavePermissionSchema = z.object({
    body: z.union([
        CreatePermissionInputSchema, // 先检查更新模式（有id）
        UpdatePermissionInputSchema // 再检查创建模式（无id）
    ])
})

export type SavePermissionParams = z.infer<typeof SavePermissionSchema.shape.body>

// ==============================
// 查询参数模式
// ==============================

// 获取权限节点参数（根据parent_id获取子权限或根权限）
export const GetPermissionNodesSchema = z.object({
    body: z.object({
        parent_id: commonValidations.id.optional() // 父权限ID，不传则返回根权限（parent_id为null）
    })
})

export type GetPermissionNodesParams = z.infer<typeof GetPermissionNodesSchema.shape.body>

// 批量获取权限参数
export const GetPermissionsByIdsSchema = z.object({
    body: z.object({
        ids: z.array(commonValidations.id).min(1) // 权限ID数组，至少包含一个ID
    })
})

export type GetPermissionsByIdsParams = z.infer<typeof GetPermissionsByIdsSchema.shape.body>

// 权限列表查询参数
export const GetPermissionsListSchema = z.object({
    body: z.object({
        type: z.number().optional(), // 权限类型（可选）
        name: z.string().optional(), // 权限名称搜索（可选）
        access_level: z.nativeEnum(AccessLevel).optional(), // 访问级别（可选）
        ...commonValidations.pagination.shape
    })
})

export type GetPermissionsListParams = z.infer<typeof GetPermissionsListSchema.shape.body>
