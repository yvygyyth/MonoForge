import type { Request, RequestHandler, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { userService, authService } from "@/api/user/service";
import { ServiceResponse } from "@/common/models/serviceResponse";
// import { handleServiceResponse } from "@/common/utils/httpHandlers";
import { logger } from "@/server";
import type {
	CreateUserParams,
	UpdateUserParams,
	QueryUsersParams,
	ChangeMyPasswordParams
} from "@/api/user/model";

class UserController {
	public getUsers: RequestHandler = async (_req: Request, res: Response) => {
		try {
			const users = userService.findAllSimple();
			const serviceResponse = ServiceResponse.success("Users found", users);
			res.status(serviceResponse.code).send(serviceResponse);
		} catch (error) {
			const serviceResponse = ServiceResponse.failure(
				(error as Error).message,
				null,
				StatusCodes.INTERNAL_SERVER_ERROR
			);
			res.status(serviceResponse.code).send(serviceResponse);
		}
	};

	public getUser: RequestHandler = async (req: Request, res: Response) => {
		try {
			const id = Number.parseInt(req.params.id as string, 10);
			const user = userService.findById(id);
			const serviceResponse = ServiceResponse.success("User found", user);
			res.status(serviceResponse.code).send(serviceResponse);
		} catch (error) {
			const serviceResponse = ServiceResponse.failure(
				(error as Error).message,
				null,
				StatusCodes.INTERNAL_SERVER_ERROR
			);
			res.status(serviceResponse.code).send(serviceResponse);
		}
	};

	public login: RequestHandler = async (req: Request, res: Response) => {
		try {
			const { account, password } = req.body as { account: string; password: string };
			const result = await authService.login(account, password);
			const serviceResponse = ServiceResponse.success("登录成功", result);
			res.status(serviceResponse.code).send(serviceResponse);
		} catch (error) {
			const serviceResponse = ServiceResponse.failure(
				(error as Error).message,
				null,
				StatusCodes.INTERNAL_SERVER_ERROR
			);
			res.status(serviceResponse.code).send(serviceResponse);
		}
	};

	public queryUsers: RequestHandler = async (req: Request, res: Response) => {
		try {
			const params = req.body;
			const result = userService.queryUsers(params);
			const serviceResponse = ServiceResponse.success("Users queried successfully", result.data, StatusCodes.OK, result.total);
			res.status(serviceResponse.code).send(serviceResponse);
		} catch (error) {
			const serviceResponse = ServiceResponse.failure(
				(error as Error).message,
				null,
				StatusCodes.INTERNAL_SERVER_ERROR
			);
			res.status(serviceResponse.code).send(serviceResponse);
		}
	};

	public updateUserRoles: RequestHandler = async (req: Request, res: Response) => {
		try {
			const userId = Number.parseInt(req.params.id as string, 10);
			const { roles } = req.body as { roles: number[] };

			const result = userService.updateUserRoles(userId, roles);
			const serviceResponse = ServiceResponse.success("User roles updated successfully", result);
			res.status(serviceResponse.code).send(serviceResponse);
		} catch (error) {
			const serviceResponse = ServiceResponse.failure(
				(error as Error).message,
				null,
				StatusCodes.INTERNAL_SERVER_ERROR
			);
			res.status(serviceResponse.code).send(serviceResponse);
		}
	};


	public deleteUser: RequestHandler = async (req: Request, res: Response) => {
		try {
			const id = Number.parseInt(req.params.id as string, 10);
			const result = userService.deleteUser(id);
			const serviceResponse = ServiceResponse.success("User deleted successfully", null);
			res.status(serviceResponse.code).send(serviceResponse);
		} catch (error) {
			const serviceResponse = ServiceResponse.failure(
				(error as Error).message,
				null,
				StatusCodes.INTERNAL_SERVER_ERROR
			);
			res.status(serviceResponse.code).send(serviceResponse);
		}
	};

	public changeMyPassword: RequestHandler = async (req: Request, res: Response) => {
		try {
			// 从token中获取用户ID
			const userId = res.locals.user.id;
			const { oldPassword, newPassword } = req.body;

			const result = await userService.changePassword(userId, oldPassword, newPassword);
			const serviceResponse = ServiceResponse.success("密码修改成功", null);
			res.status(serviceResponse.code).send(serviceResponse);
		} catch (error) {
			const serviceResponse = ServiceResponse.failure(
				(error as Error).message,
				null,
				StatusCodes.INTERNAL_SERVER_ERROR
			);
			res.status(serviceResponse.code).send(serviceResponse);
		}
	};

	// 创建新用户
	createUser = async (req: Request, res: Response) => {
		try {
			const params: CreateUserParams = req.body;
			const user = await userService.createUser(params);
			const responseBody = ServiceResponse.success("用户创建成功", user);
			res.status(responseBody.code).send(responseBody);
		} catch (ex) {
			const errorMessage = `Error in createUser: ${(ex as Error).message}`;
			logger.error(errorMessage);
			const responseBody = ServiceResponse.failure("创建用户时发生错误", null, StatusCodes.BAD_REQUEST);
			res.status(responseBody.code).send(responseBody);
		}
	};

	// 更新用户信息
	updateUser = async (req: Request, res: Response) => {
		try {
			const userId = Number.parseInt(req.params.id as string, 10);
			const params: UpdateUserParams = req.body;
			const user = await userService.updateUser(userId, params);
			const responseBody = ServiceResponse.success("用户更新成功", user);
			res.status(responseBody.code).send(responseBody);
		} catch (ex) {
			const errorMessage = `Error in updateUser: ${(ex as Error).message}`;
			logger.error(errorMessage);
			const responseBody = ServiceResponse.failure("更新用户时发生错误", null, StatusCodes.BAD_REQUEST);
			res.status(responseBody.code).send(responseBody);
		}
	};
}

export const userController = new UserController();
