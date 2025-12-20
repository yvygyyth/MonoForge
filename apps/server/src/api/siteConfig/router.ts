import express, { type Router } from 'express'
import { UpdateSiteConfigByKeyRouteSchema, QuerySiteConfigsRequestSchema } from '@zjasjs/types'
import { validateRequest } from '@/common/utils/httpHandlers'
import { siteConfigController } from './controller'

export const siteConfigRouter: Router = express.Router()

// ==============================
// 网站配置相关路由
// ==============================

// 获取所有配置项接口
siteConfigRouter.get('/all', siteConfigController.getAllConfigs)

// 分页获取配置项接口（支持搜索和筛选）
siteConfigRouter.post('/query', validateRequest(QuerySiteConfigsRequestSchema), siteConfigController.queryConfigs)

// 更新配置项接口（通过key）
siteConfigRouter.put(
    '/key/:key',
    validateRequest(UpdateSiteConfigByKeyRouteSchema),
    siteConfigController.updateConfigByKey
)
