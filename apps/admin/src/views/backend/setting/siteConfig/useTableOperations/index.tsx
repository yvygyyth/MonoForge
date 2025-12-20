import { ref } from 'vue'
import { ElButton, ElIcon } from 'element-plus'
import { Edit } from '@element-plus/icons-vue'
import type { SiteConfigWithFormResponse } from '@zjasjs/types'
import { useHandlers } from './useHandlers'

export const useTableOperations = () => {
    const { editOk } = useHandlers()

    const operations = ref([
        {
            permission: '编辑',
            render: ({ row }: { row: SiteConfigWithFormResponse }) => {
                return (
                    <ElButton type="primary" onClick={() => editOk(row)} icon={Edit}>
                        编辑
                    </ElButton>
                )
            }
        }
    ])

    const operationColumnRender = (row: SiteConfigWithFormResponse) => {
        return (
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                {operations.value.map((item) => item.render({ row }))}
            </div>
        )
    }

    return {
        operations,
        operationColumnRender
    }
}

