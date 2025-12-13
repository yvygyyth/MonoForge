import type { GetPermissionNodesRequest } from '@zjasjs/types'

export const defaultSearchForm: GetPermissionNodesRequest = {
    pid: null,
    keyword: undefined,
    type: undefined,
    access_level: undefined
}

export const REFRESH_LIST_EVENT = 'refreshList'
