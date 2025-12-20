import { openEditForm } from '../useTableModal'
import { eventBus } from '@/utils/eventBus'
import { REFRESH_LIST_EVENT } from '../constants'
import type { SiteConfigWithFormResponse } from '@zjasjs/types'
import { ElMessage } from 'element-plus'

export const useHandlers = () => {
    const editOk = async (row: SiteConfigWithFormResponse) => {
        try {
            await openEditForm(row)
            ElMessage.success('编辑配置成功')
            eventBus.emit(REFRESH_LIST_EVENT)
        } catch (error) {
            // 用户取消操作，静默处理
        }
    }

    return {
        editOk
    }
}

