import type { TableInstance } from 'element-plus'
import type { Ref } from 'vue'
import { nextTick, watch, onUnmounted } from 'vue'
import type { PermissionNodeResponse } from '@zjasjs/types'
import { ROW_CLASS_PREFIX } from './useTableConfig'

export const useRowAttributes = (
    tableRef: Ref<TableInstance | undefined>,
    permissionTree: { value: PermissionNodeResponse[] }
) => {
    /**
     * 给表格行添加自定义属性（data-id）
     * 直接通过 class 选择器匹配带有唯一标识的节点，从 class 名称中提取 id
     */
    const updateRowAttributes = () => {
        if (!tableRef.value) return

        nextTick(() => {
            const tbody = tableRef.value?.$el.querySelector(
                '.el-table__body-wrapper .el-table__body tbody'
            ) as HTMLElement

            if (!tbody) return

            // 直接通过 class 选择器匹配所有带有 ROW_CLASS_PREFIX 的 tr 元素
            const trElements = tbody.querySelectorAll(`tr[class*="${ROW_CLASS_PREFIX}"]`)

            trElements.forEach((tr) => {
                const trEl = tr as HTMLElement
                // 从 class 名称中提取 id
                const classList = Array.from(trEl.classList)
                const rowClass = classList.find((cls) => cls.startsWith(ROW_CLASS_PREFIX))

                if (rowClass) {
                    // 从 class 名称中提取 id，格式：permission-row-{id}
                    const rowId = rowClass.replace(ROW_CLASS_PREFIX, '')
                    // 设置 data-id 属性
                    trEl.setAttribute('data-id', rowId)
                }
            })
        })
    }

    // 监听 permissionTree.value 的变化，自动更新行属性
    const stopWatcher = watch(
        () => permissionTree.value,
        () => {
            updateRowAttributes()
        },
        { deep: true, immediate: false }
    )

    // 组件卸载时停止监听
    onUnmounted(() => {
        stopWatcher()
    })

    return {
        updateRowAttributes
    }
}
