import type { Request, RequestHandler, Response } from 'express'
import { StatusCodes } from 'http-status-codes'
import { userService, authService } from '@/api/user/service'
import { ServiceResponse } from '@/common/models/serviceResponse'
import type { CreateUserRequest, QueryUsersRequest, ChangePasswordRequest, UpdateMyInfoRequest } from '@zjasjs/types'

class UserController {
    /**
     * 根据ID获取单个用户
     */
    public getUser: RequestHandler = async (req: Request, res: Response) => {
        try {
            const id = Number.parseInt(req.params.id as string, 10)
            const user = userService.findById(id)
            const serviceResponse = ServiceResponse.success('User found', user)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 用户登录
     */
    public login: RequestHandler = async (req: Request, res: Response) => {
        try {
            const { account, password } = req.body as { account: string; password: string }
            const result = await authService.login(account, password)
            const serviceResponse = ServiceResponse.success('登录成功', result)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 查询用户列表（支持分页和筛选）
     */
    public queryUsers: RequestHandler = async (req: Request, res: Response) => {
        try {
            const params = req.body as QueryUsersRequest
            const result = userService.queryUsers(params)
            const serviceResponse = ServiceResponse.success(
                'Users queried successfully',
                result.data,
                StatusCodes.OK,
                result.total
            )
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 更新用户角色
     */
    public updateUserRoles: RequestHandler = async (req: Request, res: Response) => {
        try {
            const userId = Number.parseInt(req.params.id as string, 10)
            const { roles } = req.body as { roles: number[] }

            const result = userService.updateUserRoles(userId, roles)
            const serviceResponse = ServiceResponse.success('User roles updated successfully', result)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 删除用户
     */
    public deleteUser: RequestHandler = async (req: Request, res: Response) => {
        try {
            const id = Number.parseInt(req.params.id as string, 10)
            userService.deleteUser(id)
            const serviceResponse = ServiceResponse.success('User deleted successfully', null)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 修改当前用户密码（需要token验证）
     */
    public changeMyPassword: RequestHandler = async (req: Request, res: Response) => {
        try {
            // 从token中获取用户ID
            const userId = res.locals.user.id
            const { oldPassword, newPassword } = req.body as ChangePasswordRequest

            await userService.changePassword(userId, oldPassword, newPassword)
            const serviceResponse = ServiceResponse.success('密码修改成功', null)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 根据ID修改用户密码
     */
    public changePasswordById: RequestHandler = async (req: Request, res: Response) => {
        try {
            const userId = Number.parseInt(req.params.id as string, 10)
            const { newPassword } = req.body as { newPassword: string }

            const result = await userService.changePasswordById(userId, newPassword)
            const serviceResponse = ServiceResponse.success('密码修改成功', result)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 获取当前登录用户信息（根据token）
     */
    public getMyUser: RequestHandler = async (_req: Request, res: Response) => {
        try {
            const userId = res.locals.user.id
            const user = userService.findById(userId)
            const serviceResponse = ServiceResponse.success('用户信息获取成功', user)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }

    /**
     * 创建新用户
     */
    public createUser: RequestHandler = async (req: Request, res: Response) => {
        try {
            const params: CreateUserRequest = req.body
            const user = await userService.createUser(params)
            const responseBody = ServiceResponse.success('用户创建成功', user)
            res.status(responseBody.code).send(responseBody)
        } catch (ex) {
            const responseBody = ServiceResponse.failure('创建用户时发生错误', null, StatusCodes.BAD_REQUEST)
            res.status(responseBody.code).send(responseBody)
        }
    }

    /**
     * 更新用户信息
     */
    public updateUser: RequestHandler = async (req: Request, res: Response) => {
        try {
            const userId = Number.parseInt(req.params.id as string, 10)
            const user = await userService.updateUser({
                id: userId,
                ...req.body
            })
            const responseBody = ServiceResponse.success('用户更新成功', user)
            res.status(responseBody.code).send(responseBody)
        } catch (ex) {
            const responseBody = ServiceResponse.failure('更新用户时发生错误', null, StatusCodes.BAD_REQUEST)
            res.status(responseBody.code).send(responseBody)
        }
    }

    /**
     * 更新当前用户信息（从token获取用户ID）
     */
    public updateMyInfo: RequestHandler = async (req: Request, res: Response) => {
        try {
            // 从token中获取用户ID
            const userId = res.locals.user.id
            await userService.updateUser({
                id: userId,
                ...req.body
            })
            const responseBody = ServiceResponse.success('用户信息更新成功', null)
            res.status(responseBody.code).send(responseBody)
        } catch (ex) {
            const responseBody = ServiceResponse.failure('更新用户信息时发生错误', null, StatusCodes.BAD_REQUEST)
            res.status(responseBody.code).send(responseBody)
        }
    }

    /**
     * 获取所有用户信息（只查询 user_info 表）
     */
    public getAllUserInfo: RequestHandler = async (_req: Request, res: Response) => {
        try {
            const userInfoList = userService.findAllUserInfo()
            const serviceResponse = ServiceResponse.success('用户信息列表获取成功', userInfoList)
            res.status(serviceResponse.code).send(serviceResponse)
        } catch (error) {
            const serviceResponse = ServiceResponse.failure(
                (error as Error).message,
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            )
            res.status(serviceResponse.code).send(serviceResponse)
        }
    }
}

export const userController = new UserController()
