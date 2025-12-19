import Sortable from 'sortablejs'
import type { TableInstance } from 'element-plus'
import type { Ref } from 'vue'
import { nextTick, onUnmounted } from 'vue'
import { updatePermissionPosition } from '@/api/permission'
import { ElMessage, ElNotification } from 'element-plus'
import type { PermissionNodeResponse } from '@zjasjs/types'

// 拖拽手柄按钮的 class 名称
export const HANDLE_BUTTON_CLASS = 'table-row-weigh-sort'

export const useDragSort = (
    tableRef: Ref<TableInstance | undefined>,
    tableData: { value: PermissionNodeResponse[] },
    refreshCallback?: (pid?: number | null) => void
) => {
    let sortableInstance: Sortable | null = null

    /**
     * 从拖拽行元素（tr）中获取 id 属性
     */
    const getRowId = (item: HTMLElement): string | null => {
        return item.getAttribute('data-id')
    }

    /**
     * 初始化拖拽排序
     */
    const initDragSort = () => {
        if (!tableRef.value) return

        nextTick(() => {
            const tbody = tableRef.value?.$el.querySelector(
                '.el-table__body-wrapper .el-table__body tbody'
            ) as HTMLElement

            if (!tbody) {
                console.warn('无法找到表格 tbody 元素')
                return
            }

            // 如果已存在实例，先销毁
            if (sortableInstance) {
                sortableInstance.destroy()
            }

            sortableInstance = Sortable.create(tbody, {
                animation: 200,
                handle: `.${HANDLE_BUTTON_CLASS}`, // 拖拽手柄
                ghostClass: 'ba-table-row', // 拖拽时的样式类
                filter: '.el-table__expand-column', // 过滤掉展开列，避免拖拽展开按钮
                dataIdAttr: 'data-id',
                onEnd: async (evt) => {
                    const { oldIndex, newIndex, item } = evt

                    // 位置未改变，不需要恢复
                    if (oldIndex === newIndex || oldIndex === undefined || newIndex === undefined) {
                        return
                    }

                    // 通过 oldIndex 和 newIndex 直接恢复位置
                    // Sortable.js 已经将元素移动到 newIndex 位置，我们需要移回 oldIndex

                    // 先移除当前元素
                    item.remove()

                    // 获取移除后的所有子元素
                    const children = Array.from(tbody.children)

                    // 插入到 oldIndex 位置
                    if (oldIndex < children.length) {
                        // 插入到 oldIndex 位置的元素之前
                        tbody.insertBefore(item, children[oldIndex])
                    } else {
                        // 如果 oldIndex 超出范围，追加到末尾
                        tbody.appendChild(item)
                    }
                }
            })
        })
    }

    /**
     * 销毁拖拽排序
     */
    const destroyDragSort = () => {
        if (sortableInstance) {
            sortableInstance.destroy()
            sortableInstance = null
        }
    }

    // 组件卸载时自动清理
    onUnmounted(() => {
        destroyDragSort()
    })

    return {
        initDragSort,
        destroyDragSort
    }
}
