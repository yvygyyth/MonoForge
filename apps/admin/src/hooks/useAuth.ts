import { useAdminInfo } from '@/stores/adminInfo'
import type { LoginRequest } from '@zjasjs/types'
import { login as loginApi, getMyUser } from '@/api/auth'
import { adminBaseRoutePath } from '/@/router/static/adminBase'
import router from '@/router'
export const useAuth = () => {
    const adminInfo = useAdminInfo()

    const updateUserInfo = async () => {
        const infoResponse = await getMyUser()
        adminInfo.dataFill(infoResponse.data)
    }

    const login = async (data: LoginRequest) => {
        const res = await loginApi(data)
        adminInfo.dataFill(res.data, false)
        updateUserInfo()
        router.push({ path: adminBaseRoutePath })
    }

    return {
        login,
        updateUserInfo
    }
}
