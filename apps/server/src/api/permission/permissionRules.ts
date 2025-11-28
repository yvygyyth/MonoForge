import { PermissionType, SavePermissionParams, AccessLevel } from "./model";

// 位掩码定义
const ALLOWED_PUBLIC = 0b001; // 1
const ALLOWED_PROTECTED = 0b010; // 2
const ALLOWED_PRIVATE = 0b100; // 4
const ALLOWED_ALL = ALLOWED_PUBLIC | ALLOWED_PROTECTED | ALLOWED_PRIVATE; // 7

// 第一层按 type 分类，第二层为具体规则
type Rule = {
    match: (p: { code: string; method?: string; route?: string | null }) => boolean;
    allowed: number;         // 位掩码
};

type RuleGroup = {
    type: PermissionType;
    rules: Rule[];
};

// 特殊接口集合
const publicOnly = new Set<string>([
    "/users/login_POST",
]);

const privateOrProtected = new Set<string>([
    "/users/change-password_PUT",
]);

const privateOnly = new Set<string>([
    "/permissions/save_POST",
    "/permissions/batch_POST",
    "/permissions/:id_DELETE",
    "/roles/save_POST",
    "/roles/:id/DELETE",
    "/users/create_POST",
    "/users/:id/roles_PUT",
    "/secrets_PUT",
]);

const rules: RuleGroup[] = [
    {
        type: PermissionType.MENU,
        rules: [
            { match: () => true, allowed: ALLOWED_ALL }, // 菜单默认全部允许
        ],
    },
    {
        type: PermissionType.MODULE,
        rules: [
            { match: () => true, allowed: ALLOWED_ALL }, // 模块默认全部允许
        ],
    },
    {
        type: PermissionType.API,
        rules: [
            {
                match: (p) => publicOnly.has(p.code),
                allowed: ALLOWED_PUBLIC,
            },
            {
                match: (p) => privateOrProtected.has(p.code),
                allowed: ALLOWED_PROTECTED | ALLOWED_PRIVATE,
            },
            {
                match: (p) => privateOnly.has(p.code),
                allowed: ALLOWED_PRIVATE,
            },
            {
                match: () => true, // 兜底
                allowed: ALLOWED_ALL,
            },
        ],
    },
];

// 生成 allowed_access_levels
export function getAllowedAccessLevels(p: SavePermissionParams): number {
    const group = rules.find((g) => g.type === p.type);
    if (!group) return ALLOWED_ALL;

    for (const rule of group.rules) {
        if (rule.match(p)) return rule.allowed;
    }

    return ALLOWED_ALL; // 兜底
}

export function downgradeAccessLevel(access_level: AccessLevel, allowedMask: number): AccessLevel {
    // 检查当前访问级别是否被允许
    if (access_level & allowedMask) return access_level;

    // 按优先级顺序查找允许的访问级别（从高权限到低权限降级）
    if (allowedMask & ALLOWED_PRIVATE) return AccessLevel.PRIVATE;
    if (allowedMask & ALLOWED_PROTECTED) return AccessLevel.PROTECTED;
    if (allowedMask & ALLOWED_PUBLIC) return AccessLevel.PUBLIC;

    return AccessLevel.PRIVATE; // 极端情况，默认返回最严格的级别
}