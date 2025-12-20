import type { Request, RequestHandler, Response } from 'express'
import { StatusCodes } from 'http-status-codes'
import { siteConfigService } from '@/api/siteConfig/service'
import { ServiceResponse } from '@/common/models/serviceResponse'
import type {
    UpdateSiteConfigRequest,
    QuerySiteConfigsRequest,
    GetSiteConfigsByKeysRequest
} from '@zjasjs/types'

class SiteConfigController {
    // ==============================
    // 网站配置相关控制器
    // ==============================

    /**
     * 获取所有配置项
     */
    public getAllConfigs: RequestHandler = async (_req: Request, res: Response) => {
        try {
            const configs = siteConfigService.getAllConfigs()
            const serviceResponse = ServiceResponse.success('配置列表获取成功', configs)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 分页获取配置项（支持搜索和筛选）
     */
    public queryConfigs: RequestHandler = async (req: Request, res: Response) => {
        try {
            const params: QuerySiteConfigsRequest = req.body
            const result = siteConfigService.queryConfigs(params)
            const serviceResponse = ServiceResponse.success('查询成功', result.data, 200, result.total)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 根据ID获取单个配置项
     */
    public getConfig: RequestHandler = async (req: Request, res: Response) => {
        try {
            const id = Number.parseInt(req.params.id as string, 10)
            const config = siteConfigService.getConfigById(id)
            const serviceResponse = ServiceResponse.success('配置获取成功', config)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 根据key获取单个配置项
     */
    public getConfigByKey: RequestHandler = async (req: Request, res: Response) => {
        try {
            const key = req.params.key as string
            const config = siteConfigService.getConfigByKey(key)
            const serviceResponse = ServiceResponse.success('配置获取成功', config)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 根据多个key获取配置项
     */
    public getConfigsByKeys: RequestHandler = async (req: Request, res: Response) => {
        try {
            const params: GetSiteConfigsByKeysRequest = req.body
            const configs = siteConfigService.getConfigsByKeys(params)
            const serviceResponse = ServiceResponse.success('配置列表获取成功', configs)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 更新配置项（通过ID）
     * 后台只能修改value字段
     */
    public updateConfig: RequestHandler = async (req: Request, res: Response) => {
        try {
            const id = Number.parseInt(req.params.id as string, 10)
            const { value } = req.body as { value: string }

            const config = siteConfigService.updateConfig({
                id,
                value
            })
            const serviceResponse = ServiceResponse.success('配置更新成功', config)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 更新配置项（通过key）
     * 后台只能修改value字段
     */
    public updateConfigByKey: RequestHandler = async (req: Request, res: Response) => {
        try {
            const key = req.params.key as string
            const { value } = req.body as { value: string }

            const config = siteConfigService.updateConfigByKey(key, { value })
            const serviceResponse = ServiceResponse.success('配置更新成功', config)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

}

export const siteConfigController = new SiteConfigController()

