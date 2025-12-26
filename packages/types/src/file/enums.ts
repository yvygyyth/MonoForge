// 访问级别
export enum FileAccessLevel {
    PUBLIC = 1, // 公开：无需token即可访问
    PROTECTED = 2 // 保护：需要合法token，但不需要特定权限
}
