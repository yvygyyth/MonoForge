import '@/common/request/register'
import { env } from '@/common/utils/envConfig'
import { app, logger } from '@/server'
import { seedDatabase } from '@/db/seed'
import { permissionMapper } from '@/services/permissionMapper'

// 启动服务器
const startServer = async () => {
    try {
        const server = app.listen(env.PORT, async () => {
            const { NODE_ENV, HOST, PORT } = env
            console.log(`Server (${NODE_ENV}) running on port http://${HOST}:${PORT}`)

            // 在所有路由和中间件注册完成后初始化权限
            try {
                // 1. 首先初始化数据库和权限数据
                await seedDatabase(app)

                // 2. 数据库初始化完成后，立即初始化权限映射表
                permissionMapper.initialize()

                logger.info('服务器初始化完成，权限系统已就绪')
            } catch (error) {
                console.error('服务器初始化失败:', error)
                process.exit(1)
            }
        })

        const onCloseSignal = () => {
            logger.info('sigint received, shutting down')
            server.close(() => {
                logger.info('server closed')
                process.exit()
            })
            setTimeout(() => process.exit(1), 10000).unref() // Force shutdown after 10s
        }

        process.on('SIGINT', onCloseSignal)
        process.on('SIGTERM', onCloseSignal)
    } catch (error) {
        process.exit(1)
    }
}

startServer()
