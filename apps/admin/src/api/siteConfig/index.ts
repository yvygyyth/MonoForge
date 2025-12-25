import { idempotentRequestor } from '@/api/requestor'
import type {
    QuerySiteConfigsRequest,
    UpdateSiteConfigByKeyRequest,
    SiteConfigWithFormResponse,
    SiteConfigResponse
} from '@zjasjs/types'

// 分页查询配置项（支持搜索和筛选）
export const querySiteConfigs = (data: QuerySiteConfigsRequest) => {
    return idempotentRequestor.post<ApiPromise<SiteConfigWithFormResponse[]>>('/site-configs/query', data)
}

// 通过key更新配置项
export const updateSiteConfigByKey = (data: UpdateSiteConfigByKeyRequest) => {
    return idempotentRequestor.put<ApiPromise<SiteConfigResponse>>(`/site-configs/key/${data.key}`, data.value)
}
