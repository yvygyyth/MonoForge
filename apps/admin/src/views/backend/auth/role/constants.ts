import type { GetRolesPageRequest } from '@zjasjs/types'

export const defaultSearchForm: GetRolesPageRequest = {
    keyword: undefined,
    time_range: undefined,
    page: 1,
    limit: 10
}

export const REFRESH_LIST_EVENT = 'refreshRoleList'

