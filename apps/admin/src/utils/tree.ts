/**
 * 树节点类型
 */
type TreeNode<T, K extends string> = T & {
    [P in K]: TreeNode<T, K>[]
}

/**
 * 将列表数据转换为树形结构
 * @param list 列表数据
 * @param options 配置选项
 * @param options.idKey id字段名，默认为 'id'
 * @param options.pidKey pid字段名，默认为 'pid'
 * @param options.childrenKey 子节点字段名，默认为 'children'
 * @returns 树形结构数据
 */
export function listToTree<T extends Record<string, any>, K extends string = 'children'>(
    list: T[],
    options?: {
        idKey?: string
        pidKey?: string
        childrenKey?: K
        rootPid?: any
    }
): TreeNode<T, K>[] {
    const {
        idKey = 'id' as keyof T,
        pidKey = 'pid' as keyof T,
        childrenKey = 'children' as K,
        rootPid = null
    } = options || {}

    const nodeMap = new Map<any, TreeNode<T, K>>()
    const result: TreeNode<T, K>[] = []

    // 1️⃣ 初始化所有节点
    for (const item of list) {
        nodeMap.set(item[idKey], {
            ...item,
            [childrenKey]: []
        } as TreeNode<T, K>)
    }

    // 2️⃣ 建立父子关系
    for (const item of list) {
        const node = nodeMap.get(item[idKey])!
        const parentId = item[pidKey]

        if (parentId === rootPid) {
            result.push(node)
        } else {
            const parent = nodeMap.get(parentId)
            parent?.[childrenKey].push(node)
        }

        console.log(result, 'result')
    }

    return result
}
