import helmet from "helmet";
import { env } from "@/common/utils/envConfig";

/**
 * Helmet 中间件配置
 * 在开发环境中禁用某些安全策略以便于开发和调试
 */
const helmetConfig = helmet({
    // 在开发环境中禁用内容安全策略，方便开发调试
    contentSecurityPolicy: env.isDevelopment ? false : undefined,
    // 在开发环境中禁用HSTS，避免本地开发时的HTTPS强制要求
    hsts: env.isDevelopment ? false : undefined,
});

export default helmetConfig;
