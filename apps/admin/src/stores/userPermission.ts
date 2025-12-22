import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ParsedPermissionResponse } from '@zjasjs/types'
import { listToTree } from '@/utils/tree'
// import { getMyPermissions } from '@/api/auth'
// import { useAsyncRequestRefReadonly } from '@/hooks/useAsyncRequestRefReadonly'
// import { parsePermissionArray } from '@/utils/parsePermissionMeta'

export const useUserPermission = defineStore('userPermission', () => {
    // const permissionList = useAsyncRequestRefReadonly<ParsedPermissionResponse[]>(async () => {
    //     const res = await getMyPermissions()
    //     return parsePermissionArray(res.data)
    // }, [])
    const permissionList = ref<ParsedPermissionResponse[]>([])

    const permissionListTree = computed(() => {
        return listToTree(permissionList.value)
    })

    const permissionCodeSet = computed(() => {
        return new Set(permissionList.value.map((item) => item.code))
    })

    const hasPermission = (code: string) => {
        return permissionCodeSet.value.has(code)
    }

    return {
        permissionList,
        permissionListTree,
        permissionCodeSet,
        hasPermission
    }
})
