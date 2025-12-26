import {
    PermissionType,
    CreatePermissionRequest,
    UpdatePermissionRequest,
    AccessLevel,
    PermissionMetaApiSchema
} from '@zjasjs/types'
import { DOWNLOAD_URL } from '@/common/utils/fileDownloadUrl'
// 位掩码定义
const ALLOWED_PUBLIC = 0b001 // 1
const ALLOWED_PROTECTED = 0b010 // 2
const ALLOWED_PRIVATE = 0b100 // 4
const ALLOWED_ALL = ALLOWED_PUBLIC | ALLOWED_PROTECTED | ALLOWED_PRIVATE // 7

// 从 meta 中生成权限标识符（用于匹配）
function generatePermissionKey(p: CreatePermissionRequest | UpdatePermissionRequest): string | null {
    if (p.type === PermissionType.API && p.meta) {
        const metaResult = PermissionMetaApiSchema.safeParse(p.meta)
        if (metaResult.success) {
            const apiMeta = metaResult.data
            return `${apiMeta.route}_${apiMeta.method}`
        }
    }
    return null
}

// 第一层按 type 分类，第二层为具体规则
type Rule = {
    match: (p: CreatePermissionRequest | UpdatePermissionRequest) => boolean
    allowed: number // 位掩码
}

type RuleGroup = {
    type: PermissionType
    rules: Rule[]
}

// 特殊接口集合
const publicOnly = new Set<string>(['/users/login_POST', `/file/${DOWNLOAD_URL}/:id_GET`])

const privateOrProtected = new Set<string>([
    '/users/change-password_PUT',
    '/users/my-user_GET',
    '/users/my-user_PUT',
    '/permissions/my-permissions_GET'
])

const privateOnly = new Set<string>([
    '/permissions_POST',
    '/permissions/:id_PUT',
    '/permissions/batch_POST',
    '/permissions/:id_DELETE',
    '/roles/save_POST',
    '/roles/:id/DELETE',
    '/users/create_POST',
    '/users/:id/roles_PUT',
    '/secrets_PUT'
])

const rules: RuleGroup[] = [
    {
        type: PermissionType.MENU,
        rules: [
            { match: () => true, allowed: ALLOWED_ALL } // 菜单默认全部允许
        ]
    },
    {
        type: PermissionType.MODULE,
        rules: [
            { match: () => true, allowed: ALLOWED_ALL } // 模块默认全部允许
        ]
    },
    {
        type: PermissionType.API,
        rules: [
            {
                match: (p) => {
                    const key = generatePermissionKey(p)
                    return key !== null && publicOnly.has(key)
                },
                allowed: ALLOWED_PUBLIC
            },
            {
                match: (p) => {
                    const key = generatePermissionKey(p)
                    return key !== null && privateOrProtected.has(key)
                },
                allowed: ALLOWED_PROTECTED | ALLOWED_PRIVATE
            },
            {
                match: (p) => {
                    const key = generatePermissionKey(p)
                    return key !== null && privateOnly.has(key)
                },
                allowed: ALLOWED_PRIVATE
            },
            {
                match: () => true, // 兜底
                allowed: ALLOWED_ALL
            }
        ]
    }
]

// 生成 allowed_access_levels
export function getAllowedAccessLevels(p: CreatePermissionRequest | UpdatePermissionRequest): number {
    const group = rules.find((g) => g.type === p.type)
    if (!group) return ALLOWED_ALL

    for (const rule of group.rules) {
        if (rule.match(p)) return rule.allowed
    }

    return ALLOWED_ALL // 兜底
}

export function downgradeAccessLevel(access_level: AccessLevel, allowedMask: number): AccessLevel {
    // 检查当前访问级别是否被允许
    if (access_level & allowedMask) return access_level

    // 按优先级顺序查找允许的访问级别（从高权限到低权限降级）
    if (allowedMask & ALLOWED_PRIVATE) return AccessLevel.PRIVATE
    if (allowedMask & ALLOWED_PROTECTED) return AccessLevel.PROTECTED
    if (allowedMask & ALLOWED_PUBLIC) return AccessLevel.PUBLIC

    return AccessLevel.PRIVATE // 极端情况，默认返回最严格的级别
}
