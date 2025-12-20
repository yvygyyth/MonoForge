import { openAddForm } from '../useTableModal'
import { eventBus } from '@/utils/eventBus'
import { REFRESH_LIST_EVENT } from '../constants'
import { useRoles } from '@/hooks/useCachedData'

export const useHandlers = () => {
    const { roles } = useRoles()

    const addOk = async () => {
        try {
            await openAddForm()
            eventBus.emit(REFRESH_LIST_EVENT)
            roles.clear()
        } catch (error) {
            // 用户取消操作，静默处理
        }
    }

    return {
        addOk
    }
}
