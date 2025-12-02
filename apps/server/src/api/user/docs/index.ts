import { z } from 'zod'
import { OpenAPIRegistry, extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { createApiResponse } from '@/api-docs/openAPIResponseBuilders'

// 扩展 Zod 以支持 openapi 方法
extendZodWithOpenApi(z)

import {
    UserResponseSchema,
    SimpleUserResponseSchema,
    GetUserRequestSchema,
    LoginRouteSchema,
    LoginResponseSchema,
    CreateUserRouteSchema,
    UpdateUserRouteSchema,
    ChangePasswordRouteSchema,
    QueryUsersRouteSchema,
    SetUserRolesRouteSchema
} from '@zjasjs/types'

export const userRegistry = new OpenAPIRegistry()

userRegistry.register('User', UserResponseSchema)
userRegistry.register('SimpleUser', SimpleUserResponseSchema)

userRegistry.registerPath({
    method: 'get',
    path: '/users/all',
    tags: ['User'],
    responses: createApiResponse(z.array(SimpleUserResponseSchema), 'Success')
})

userRegistry.registerPath({
    method: 'get',
    path: '/users/{id}',
    tags: ['User'],
    summary: '根据ID获取单个用户',
    request: { params: GetUserRequestSchema.shape.params },
    responses: createApiResponse(UserResponseSchema, '用户获取成功')
})

// 用户查询接口
userRegistry.registerPath({
    method: 'post',
    path: '/users/query',
    tags: ['User'],
    summary: '分页查询用户',
    description: '支持分页和筛选条件的用户查询',
    request: {
        body: {
            content: {
                'application/json': {
                    schema: QueryUsersRouteSchema.shape.body
                }
            }
        }
    },
    responses: {
        200: {
            description: '用户查询成功',
            content: {
                'application/json': {
                    schema: z.object({
                        code: z.number(),
                        msg: z.string(),
                        data: z.array(UserResponseSchema),
                        count: z.number().optional()
                    })
                }
            }
        }
    }
})

// 创建新用户接口
userRegistry.registerPath({
    method: 'post',
    path: '/users/create',
    tags: ['User'],
    summary: '创建新用户',
    description: '创建新用户，account和password为必填项',
    request: { body: { content: { 'application/json': { schema: CreateUserRouteSchema.shape.body } } } },
    responses: createApiResponse(UserResponseSchema, '用户创建成功')
})

// 更新用户信息接口
userRegistry.registerPath({
    method: 'put',
    path: '/users/{id}',
    tags: ['User'],
    summary: '更新用户信息',
    description: '更新指定用户的信息，所有字段都是可选的',
    request: {
        params: UpdateUserRouteSchema.shape.params,
        body: { content: { 'application/json': { schema: UpdateUserRouteSchema.shape.body } } }
    },
    responses: createApiResponse(UserResponseSchema, '用户更新成功')
})

// 删除用户接口
userRegistry.registerPath({
    method: 'delete',
    path: '/users/{id}',
    tags: ['User'],
    summary: '删除用户',
    description: '删除指定用户，会自动删除相关的用户角色关系',
    request: { params: GetUserRequestSchema.shape.params },
    responses: createApiResponse(z.object({ deleted: z.boolean() }), '用户删除成功')
})

// 设置用户角色接口
userRegistry.registerPath({
    method: 'put',
    path: '/users/{id}/roles',
    tags: ['User'],
    summary: '设置用户角色',
    description: '为指定用户设置角色列表（覆盖模式）',
    request: {
        params: SetUserRolesRouteSchema.shape.params,
        body: {
            content: {
                'application/json': {
                    schema: SetUserRolesRouteSchema.shape.body
                }
            }
        }
    },
    responses: createApiResponse(z.object({ success: z.boolean() }), '用户角色设置成功')
})

userRegistry.registerPath({
    method: 'post',
    path: '/users/login',
    tags: ['User'],
    summary: '用户登录',
    description: '用户账户密码登录，返回JWT token',
    request: { body: { content: { 'application/json': { schema: LoginRouteSchema.shape.body } } } },
    responses: createApiResponse(LoginResponseSchema, '登录成功')
})

userRegistry.registerPath({
    method: 'put',
    path: '/users/change-password',
    tags: ['User'],
    summary: '修改当前用户密码',
    description: '通过token验证身份，修改当前登录用户的密码',
    security: [{ bearerAuth: [] }],
    request: { body: { content: { 'application/json': { schema: ChangePasswordRouteSchema.shape.body } } } },
    responses: createApiResponse(z.object({ success: z.boolean() }), '密码修改成功')
})
