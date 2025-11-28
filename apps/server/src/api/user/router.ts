import express, { type Router } from "express";
import {
    GetUserSchema,
    LoginSchema,
    CreateUserSchema,
    UpdateUserSchema,
    ChangeMyPasswordSchema,
    QueryUsersSchema,
    SetUserRolesSchema
} from "@/api/user/model";
import { validateRequest } from "@/common/utils/httpHandlers";
import { userController } from "./controller";

export const userRouter: Router = express.Router();


// 用户列表查询接口 (支持分页和筛选)
userRouter.post("/query", validateRequest(QueryUsersSchema), userController.queryUsers);

// 获取所有用户 (简单列表)
userRouter.get("/all", userController.getUsers);

// 根据ID获取单个用户
userRouter.get("/:id", validateRequest(GetUserSchema), userController.getUser);

// 创建新用户接口
userRouter.post("/create", validateRequest(CreateUserSchema), userController.createUser);

// 修改当前用户密码接口（需要token验证）
userRouter.put("/change-password", validateRequest(ChangeMyPasswordSchema), userController.changeMyPassword);

// 更新用户信息接口
userRouter.put("/:id", validateRequest(UpdateUserSchema), userController.updateUser);

// 删除用户接口
userRouter.delete("/:id", validateRequest(GetUserSchema), userController.deleteUser);

// 设置用户角色接口
userRouter.put("/:id/roles", validateRequest(SetUserRolesSchema), userController.updateUserRoles);

// 登录接口
userRouter.post("/login", validateRequest(LoginSchema), userController.login);
