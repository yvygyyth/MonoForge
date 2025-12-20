import { z } from 'zod'
import { OpenAPIRegistry, extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { createApiResponse } from '@/api-docs/openAPIResponseBuilders'

// 扩展 Zod 以支持 openapi 方法
extendZodWithOpenApi(z)

import {
    SiteConfigResponseSchema,
    GetSiteConfigRequestSchema,
    UpdateSiteConfigRouteSchema,
    UpdateSiteConfigByKeyRouteSchema,
    GetSiteConfigByKeyRequestSchema,
    GetSiteConfigsByKeysRequestSchema,
    QuerySiteConfigsRequestSchema
} from '@zjasjs/types'

export const siteConfigRegistry = new OpenAPIRegistry()

siteConfigRegistry.register('SiteConfig', SiteConfigResponseSchema)

// 获取所有配置项接口
siteConfigRegistry.registerPath({
    method: 'get',
    path: '/site-configs/all',
    tags: ['SiteConfig'],
    summary: '获取所有配置项',
    description: '获取系统中所有的网站配置项',
    responses: createApiResponse(z.array(SiteConfigResponseSchema), '配置列表获取成功')
})

// 分页获取配置项接口
siteConfigRegistry.registerPath({
    method: 'post',
    path: '/site-configs/query',
    tags: ['SiteConfig'],
    summary: '分页获取配置项',
    description: '支持分页和筛选条件的配置项查询',
    request: {
        body: {
            content: {
                'application/json': {
                    schema: QuerySiteConfigsRequestSchema.shape.body
                }
            }
        }
    },
    responses: {
        200: {
            description: '查询成功',
            content: {
                'application/json': {
                    schema: z.object({
                        code: z.number(),
                        msg: z.string(),
                        data: z.array(SiteConfigResponseSchema),
                        count: z.number().optional()
                    })
                }
            }
        }
    }
})

// 根据ID获取单个配置项接口
siteConfigRegistry.registerPath({
    method: 'get',
    path: '/site-configs/{id}',
    tags: ['SiteConfig'],
    summary: '根据ID获取单个配置项',
    request: { params: GetSiteConfigRequestSchema.shape.params },
    responses: createApiResponse(SiteConfigResponseSchema, '配置获取成功')
})

// 根据key获取单个配置项接口
siteConfigRegistry.registerPath({
    method: 'get',
    path: '/site-configs/key/{key}',
    tags: ['SiteConfig'],
    summary: '根据key获取单个配置项',
    request: { params: GetSiteConfigByKeyRequestSchema.shape.params },
    responses: createApiResponse(SiteConfigResponseSchema, '配置获取成功')
})

// 根据多个key获取配置项接口
siteConfigRegistry.registerPath({
    method: 'post',
    path: '/site-configs/keys',
    tags: ['SiteConfig'],
    summary: '根据多个key获取配置项',
    description: '根据提供的key数组获取对应的配置项',
    request: {
        body: {
            content: {
                'application/json': {
                    schema: GetSiteConfigsByKeysRequestSchema.shape.body
                }
            }
        }
    },
    responses: createApiResponse(z.array(SiteConfigResponseSchema), '配置列表获取成功')
})

// 更新配置项接口（通过ID）
siteConfigRegistry.registerPath({
    method: 'put',
    path: '/site-configs/{id}',
    tags: ['SiteConfig'],
    summary: '更新配置项（通过ID）',
    description: '更新指定ID的配置项',
    request: {
        params: UpdateSiteConfigRouteSchema.shape.params,
        body: { content: { 'application/json': { schema: UpdateSiteConfigRouteSchema.shape.body } } }
    },
    responses: createApiResponse(SiteConfigResponseSchema, '配置更新成功')
})

// 更新配置项接口（通过key）
siteConfigRegistry.registerPath({
    method: 'put',
    path: '/site-configs/key/{key}',
    tags: ['SiteConfig'],
    summary: '更新配置项（通过key）',
    description: '更新指定key的配置项',
    request: {
        params: UpdateSiteConfigByKeyRouteSchema.shape.params,
        body: { content: { 'application/json': { schema: UpdateSiteConfigByKeyRouteSchema.shape.body } } }
    },
    responses: createApiResponse(SiteConfigResponseSchema, '配置更新成功')
})
