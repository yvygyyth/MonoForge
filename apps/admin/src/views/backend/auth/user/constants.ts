import type { QueryUsersRequest } from '@zjasjs/types'

export const defaultSearchForm: QueryUsersRequest = {
    account: undefined,
    nickname: undefined,
    email: undefined,
    phone: undefined,
    timeRange: undefined,
    page: 1,
    limit: 10
}

export const REFRESH_LIST_EVENT = 'refreshUserList'

