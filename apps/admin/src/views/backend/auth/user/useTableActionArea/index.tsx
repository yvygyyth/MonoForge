import { ref } from 'vue'
import { useHandlers } from './useHandlers'
import { ElButton, ElIcon } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

export const useTableActionArea = () => {
    const { addOk } = useHandlers()

    const tableActionButtons = ref([
        {
            render: () => (
                <ElButton
                    v-slots={{
                        icon: () => (
                            <ElIcon>
                                <Plus />
                            </ElIcon>
                        )
                    }}
                    onClick={addOk}
                    type="primary"
                >
                    新增用户
                </ElButton>
            )
        }
    ])

    const render = () => {
        return tableActionButtons.value.map((item) => {
            return item.render()
        })
    }

    return {
        render
    }
}

