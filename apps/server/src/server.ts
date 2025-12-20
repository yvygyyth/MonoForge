import cors from 'cors'
import express, { type Express } from 'express'
import { pino } from 'pino'
import { healthCheckRouter } from '@/api/healthCheck/healthCheckRouter'
import { userRouter } from '@/api/user/router'
import { openAPIRouter } from '@/api-docs/openAPIRouter'
import { fileRouter } from '@/api/file/router'
import { permissionRouter } from '@/api/permission/router'
import { roleRouter } from '@/api/role/router'
import { siteConfigRouter } from '@/api/siteConfig/router'
import errorHandler from '@/common/middleware/errorHandler'
import helmetConfig from '@/common/middleware/helmetConfig'
import rateLimiter from '@/common/middleware/rateLimiter'
import requestLogger from '@/common/middleware/requestLogger'
import { env } from '@/common/utils/envConfig'
import { tokenValidator } from '@/common/middleware/tokenValidator'
import { permissionValidator } from '@/common/middleware/permissionValidator'
import { secretsMapper } from '@/services/secretsMapper'

const logger = pino({ name: 'server start' })
const app: Express = express()

// 初始化密钥管理器（确保在其他组件使用之前初始化）
secretsMapper

// 设置信任反向代理
app.set('trust proxy', true)

// 中间件
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }))
app.use(helmetConfig)
app.use(rateLimiter)

// 请求日志
app.use(requestLogger)

// token和权限验证
app.use(tokenValidator)
app.use(permissionValidator)

// 路由
app.use('/health-check', healthCheckRouter)
app.use('/users', userRouter) // 再注册需要token验证的路由
app.use('/file', fileRouter)
app.use('/permissions', permissionRouter)
app.use('/roles', roleRouter)
app.use('/site-configs', siteConfigRouter)

// Swagger UI
app.use(openAPIRouter)

// Error handlers
app.use(errorHandler())

export { app, logger }
