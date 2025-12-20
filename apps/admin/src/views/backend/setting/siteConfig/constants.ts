import type { QuerySiteConfigsRequest } from '@zjasjs/types'

export const defaultSearchForm: QuerySiteConfigsRequest = {
    keyword: undefined,
    page: 1,
    limit: 10
}

export const REFRESH_LIST_EVENT = 'refreshSiteConfigList'

