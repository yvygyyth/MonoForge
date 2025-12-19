<template>
    <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="pageSizes"
        :layout="layout"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        class="ba-table-pagination"
    />
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
    modelValue: {
        page: number
        limit: number
    }
    total: number
    pageSizes?: number[]
    layout?: string
}

const props = withDefaults(defineProps<Props>(), {
    pageSizes: () => [10, 20, 50, 100],
    layout: 'total, sizes, prev, pager, next, jumper'
})

const emit = defineEmits<{
    'update:modelValue': [value: { page: number; limit: number }]
    'size-change': [size: number]
    'current-change': [page: number]
}>()

const currentPage = computed({
    get: () => props.modelValue.page,
    set: (value: number) => {
        emit('update:modelValue', {
            ...props.modelValue,
            page: value
        })
    }
})

const pageSize = computed({
    get: () => props.modelValue.limit,
    set: (value: number) => {
        emit('update:modelValue', {
            ...props.modelValue,
            limit: value
        })
    }
})

const handleSizeChange = (size: number) => {
    // 更新 limit
    emit('update:modelValue', {
        ...props.modelValue,
        limit: size,
        page: 1 // 切换每页条数时重置到第一页
    })
    emit('size-change', size)
}

const handleCurrentChange = (page: number) => {
    // 更新 page
    emit('update:modelValue', {
        ...props.modelValue,
        page: page
    })
    emit('current-change', page)
}
</script>

<style scoped lang="scss">
.ba-table-pagination {
    margin-top: 16px;
    justify-content: flex-end;
}
</style>

