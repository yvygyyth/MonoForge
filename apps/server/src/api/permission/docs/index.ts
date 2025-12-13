import { z } from 'zod'
import { OpenAPIRegistry, extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { createApiResponse } from '@/api-docs/openAPIResponseBuilders'
import { jsonBody } from '@/api-docs/openAPIRequestBuilders'

// 扩展 Zod 以支持 openapi 方法
extendZodWithOpenApi(z)

import {
    PermissionResponseSchema,
    PermissionNodeResponseSchema,
    PermissionTreeResponseSchema,
    GetPermissionRequestSchema,
    CreatePermissionRouteSchema,
    UpdatePermissionRouteSchema,
    GetPermissionNodesRequestSchema,
    GetPermissionsByIdsRequestSchema
} from '@zjasjs/types'

export const permissionRegistry = new OpenAPIRegistry()

// 注册数据模型
permissionRegistry.register('Permission', PermissionResponseSchema)
permissionRegistry.register('PermissionNode', PermissionNodeResponseSchema)

// 为递归权限树创建一个带 OpenAPI 元数据的版本
// 由于 z.lazy() 无法直接使用，我们创建一个非递归的 schema 用于文档
const PermissionTreeSchemaForOpenApi = PermissionResponseSchema.extend({
    children: z
        .array(
            PermissionResponseSchema.extend({
                children: z.array(z.any()).optional().describe('递归子权限数组')
            })
        )
        .optional()
        .describe('子权限数组')
}).openapi({
    description: '权限树结构（递归）'
})

// ==============================
// 权限相关接口文档
// ==============================

// 获取权限树
permissionRegistry.registerPath({
    method: 'get',
    path: '/permissions/tree',
    tags: ['Permission'],
    summary: '获取完整权限树',
    description: '获取系统中所有权限的树形结构',
    responses: createApiResponse(z.array(PermissionTreeSchemaForOpenApi), '权限树获取成功')
})

// 获取权限节点
permissionRegistry.registerPath({
    method: 'post',
    path: '/permissions/nodes',
    tags: ['Permission'],
    summary: '获取权限节点',
    description:
        '根据pid获取权限节点。pid语义：不传pid（undefined）则返回全部权限；传入pid为null则返回根权限（pid为null的权限）；传入具体的pid值则返回该父权限下的子权限。返回的每个节点都包含hasChildren属性，告诉客户端该节点是否还有子节点',
    request: jsonBody(GetPermissionNodesRequestSchema.shape.body),
    responses: {
        200: {
            description: '权限节点获取成功',
            content: {
                'application/json': {
                    schema: z.object({
                        success: z.boolean(),
                        message: z.string(),
                        data: z.array(PermissionNodeResponseSchema)
                    })
                }
            }
        }
    }
})

// 根据ID获取权限
permissionRegistry.registerPath({
    method: 'get',
    path: '/permissions/{id}',
    tags: ['Permission'],
    summary: '根据ID获取单个权限',
    request: { params: GetPermissionRequestSchema.shape.params },
    responses: createApiResponse(PermissionResponseSchema, '权限获取成功')
})

// 创建权限接口
permissionRegistry.registerPath({
    method: 'post',
    path: '/permissions',
    tags: ['Permission'],
    summary: '创建权限接口',
    description: '创建新权限。注意：客户端无法创建type=3的权限',
    request: jsonBody(CreatePermissionRouteSchema.shape.body),
    responses: createApiResponse(PermissionResponseSchema, '权限创建成功')
})

// 更新权限接口
permissionRegistry.registerPath({
    method: 'put',
    path: '/permissions/{id}',
    tags: ['Permission'],
    summary: '更新权限接口',
    description: '更新指定权限。注意：无法修改type=3权限除name以外的属性',
    request: {
        params: UpdatePermissionRouteSchema.shape.params,
        ...jsonBody(UpdatePermissionRouteSchema.shape.body)
    },
    responses: createApiResponse(PermissionResponseSchema, '权限更新成功')
})

// 删除权限
permissionRegistry.registerPath({
    method: 'delete',
    path: '/permissions/{id}',
    tags: ['Permission'],
    summary: '删除权限',
    description: '删除指定权限，会递归删除子权限',
    request: { params: GetPermissionRequestSchema.shape.params },
    responses: createApiResponse(z.object({ deleted: z.boolean() }), '权限删除成功')
})

// 批量获取权限
permissionRegistry.registerPath({
    method: 'post',
    path: '/permissions/batch',
    tags: ['Permission'],
    summary: '批量获取权限',
    description: '根据权限ID数组批量获取权限信息',
    request: jsonBody(GetPermissionsByIdsRequestSchema.shape.body),
    responses: createApiResponse(z.array(PermissionResponseSchema), '权限批量获取成功')
})
