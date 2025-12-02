import { z } from 'zod'
import { OpenAPIRegistry, extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { createApiResponse } from '@/api-docs/openAPIResponseBuilders'

// 扩展 Zod 以支持 openapi 方法
extendZodWithOpenApi(z)

import {
    RoleResponseSchema,
    RoleWithPermissionsResponseSchema,
    GetRoleRequestSchema,
    CreateRoleRouteSchema,
    UpdateRoleRouteSchema,
    GetRolesPageRequestSchema,
    GetRolePermissionsRequestSchema,
    PermissionResponseSchema
} from '@zjasjs/types'

export const roleRegistry = new OpenAPIRegistry()

// 注册数据模型
roleRegistry.register('Role', RoleResponseSchema)
roleRegistry.register('RoleWithPermissions', RoleWithPermissionsResponseSchema)

// ==============================
// 角色相关接口文档
// ==============================

// 获取所有角色
roleRegistry.registerPath({
    method: 'get',
    path: '/roles/all',
    tags: ['Role'],
    summary: '获取所有角色',
    description: '获取系统中所有角色列表（不带权限信息）',
    responses: createApiResponse(z.array(RoleResponseSchema), '角色列表获取成功')
})

// 分页获取角色
roleRegistry.registerPath({
    method: 'post',
    path: '/roles/query',
    tags: ['Role'],
    summary: '分页获取角色',
    description: '分页获取角色列表，包含权限信息，支持关键词搜索（name和description）和创建时间筛选',
    request: {
        body: { content: { 'application/json': { schema: GetRolesPageRequestSchema.shape.body } } }
    },
    responses: createApiResponse(
        z.object({
            data: z.array(RoleWithPermissionsResponseSchema),
            total: z.number(),
            page: z.number(),
            limit: z.number(),
            totalPages: z.number()
        }),
        '角色分页获取成功'
    )
})

// 根据ID获取角色
roleRegistry.registerPath({
    method: 'get',
    path: '/roles/{id}',
    tags: ['Role'],
    summary: '根据ID获取单个角色',
    description: '根据ID获取角色信息（包含权限信息）',
    request: {
        params: GetRoleRequestSchema.shape.params
    },
    responses: createApiResponse(RoleWithPermissionsResponseSchema, '角色获取成功')
})

// 创建角色接口
roleRegistry.registerPath({
    method: 'post',
    path: '/roles',
    tags: ['Role'],
    summary: '创建角色接口',
    description: '创建新角色',
    request: { body: { content: { 'application/json': { schema: CreateRoleRouteSchema.shape.body } } } },
    responses: createApiResponse(RoleResponseSchema, '角色创建成功')
})

// 更新角色接口
roleRegistry.registerPath({
    method: 'put',
    path: '/roles/{id}',
    tags: ['Role'],
    summary: '更新角色接口',
    description: '更新指定角色信息',
    request: {
        params: UpdateRoleRouteSchema.shape.params,
        body: { content: { 'application/json': { schema: UpdateRoleRouteSchema.shape.body } } }
    },
    responses: createApiResponse(RoleResponseSchema, '角色更新成功')
})

// 删除角色
roleRegistry.registerPath({
    method: 'delete',
    path: '/roles/{id}',
    tags: ['Role'],
    summary: '删除角色',
    description: '删除指定角色，会自动删除相关的角色权限关系',
    request: { params: GetRoleRequestSchema.shape.params },
    responses: createApiResponse(z.object({ deleted: z.boolean() }), '角色删除成功')
})

// ==============================
// 角色权限管理接口文档
// ==============================

// 获取角色权限列表
roleRegistry.registerPath({
    method: 'get',
    path: '/roles/{roleId}/permissions',
    tags: ['Role'],
    summary: '获取角色的权限列表',
    description: '获取指定角色拥有的所有权限完整信息',
    request: { params: GetRolePermissionsRequestSchema.shape.params },
    responses: createApiResponse(z.array(PermissionResponseSchema), '角色权限获取成功')
})
