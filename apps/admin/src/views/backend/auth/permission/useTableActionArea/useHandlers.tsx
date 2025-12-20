import { openAddForm } from '../useTableModal'
import { eventBus } from '@/utils/eventBus'
import { REFRESH_LIST_EVENT } from '../constants'
import { usePermissionTree } from '@/hooks/useCachedData'
export const useHandlers = () => {
    const { permissionTree } = usePermissionTree()

    const addOk = async () => {
        try {
            await openAddForm(null)
            eventBus.emit(REFRESH_LIST_EVENT)
            permissionTree.clear()
        } catch (error) {
            // 用户取消操作，静默处理
        }
    }

    return {
        addOk
    }
}
