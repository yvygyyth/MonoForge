export const skipPatterns = [
    '/health',           // 健康检查
    '/swagger',         // API文档
    '/api-docs',         // API文档
    '/favicon.ico',      // 图标
    '/static',           // 静态资源
];

export const shouldSkipRoute = (path: string): boolean => {
    return skipPatterns.some(pattern => path.includes(pattern));
}