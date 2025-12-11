import { useAdminInfo } from '/@/stores/adminInfo'
import { useSiteConfig } from '/@/stores/siteConfig'
import { indexReturn } from './contrans'

import createAxios from '/@/utils/axios'

export const url = '/admin/Index/'

export const index = async () => {
    return indexReturn
}

export function logout() {
    const adminInfo = useAdminInfo()
    return createAxios({
        url: url + 'logout',
        method: 'POST',
        data: {
            refreshToken: adminInfo.getToken('refresh')
        }
    })
}

export function baAccountCheckIn(params: object = {}) {
    const siteConfig = useSiteConfig()
    return createAxios(
        {
            url: siteConfig.apiUrl + '/api/user/checkIn',
            data: params,
            method: 'post'
        },
        {
            showSuccessMessage: true
        }
    )
}
