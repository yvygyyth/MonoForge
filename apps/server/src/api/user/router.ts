import express, { type Router } from 'express'
import {
    GetUserRequestSchema,
    LoginRouteSchema,
    CreateUserRouteSchema,
    UpdateUserRouteSchema,
    ChangePasswordRouteSchema,
    ChangePasswordByIdRouteSchema,
    QueryUsersRouteSchema,
    SetUserRolesRouteSchema,
    UpdateMyInfoRouteSchema
} from '@zjasjs/types'
import { validateRequest } from '@/common/utils/httpHandlers'
import { userController } from './controller'

export const userRouter: Router = express.Router()

// ==============================
// 用户相关路由
// ==============================

// 创建新用户接口
userRouter.post('/create', validateRequest(CreateUserRouteSchema), userController.createUser)

// 更新用户信息接口
userRouter.put('/update/:id', validateRequest(UpdateUserRouteSchema), userController.updateUser)

// 根据ID修改用户密码
userRouter.put(
    '/:id/change-password',
    validateRequest(ChangePasswordByIdRouteSchema),
    userController.changePasswordById
)

// 删除用户接口
userRouter.delete('/:id', validateRequest(GetUserRequestSchema), userController.deleteUser)

// 设置用户角色接口
userRouter.put('/:id/roles', validateRequest(SetUserRolesRouteSchema), userController.updateUserRoles)

// 用户列表查询接口（支持分页和筛选）
userRouter.post('/query', validateRequest(QueryUsersRouteSchema), userController.queryUsers)

// 获取所有用户信息（只查询 user_info 表）
userRouter.get('/info/all', userController.getAllUserInfo)

// 根据ID获取单个用户
userRouter.get('/:id', validateRequest(GetUserRequestSchema), userController.getUser)

// 获取当前登录用户信息（需要token验证）
userRouter.get('/my-user', userController.getMyUser)

// 更新当前用户信息接口（需要token验证）
userRouter.put('/my-user', validateRequest(UpdateMyInfoRouteSchema), userController.updateMyInfo)

// 修改当前用户密码接口（需要token验证）
userRouter.put('/change-password', validateRequest(ChangePasswordRouteSchema), userController.changeMyPassword)

// 登录接口
userRouter.post('/login', validateRequest(LoginRouteSchema), userController.login)
