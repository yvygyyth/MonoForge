import { z } from "zod";
import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import {
    UserSchema,
    SimpleUserSchema,
    GetUserSchema,
    LoginSchema,
    LoginResponseSchema,
    CreateUserSchema,
    UpdateUserSchema,
    ChangeMyPasswordSchema,
    QueryUsersSchema,
    SetUserRolesSchema,
} from "../model";


export const userRegistry = new OpenAPIRegistry();

userRegistry.register("User", UserSchema);
userRegistry.register("SimpleUser", SimpleUserSchema);

userRegistry.registerPath({
    method: "get",
    path: "/users/all",
    tags: ["User"],
    responses: createApiResponse(z.array(SimpleUserSchema), "Success"),
});



userRegistry.registerPath({
    method: "get",
    path: "/users/{id}",
    tags: ["User"],
    summary: "根据ID获取单个用户",
    request: { params: GetUserSchema.shape.params },
    responses: createApiResponse(UserSchema, "用户获取成功"),
});

// 用户查询接口
userRegistry.registerPath({
    method: "post",
    path: "/users/query",
    tags: ["User"],
    summary: "分页查询用户",
    description: "支持分页和筛选条件的用户查询",
    request: {
        body: {
            content: {
                "application/json": {
                    schema: QueryUsersSchema.shape.body
                }
            }
        }
    },
    responses: {
        200: {
            description: "用户查询成功",
            content: {
                "application/json": {
                    schema: z.object({
                        code: z.number(),
                        msg: z.string(),
                        data: z.array(UserSchema),
                        count: z.number().optional()
                    })
                }
            }
        }
    }
});

// 创建新用户接口
userRegistry.registerPath({
    method: "post",
    path: "/users/create",
    tags: ["User"],
    summary: "创建新用户",
    description: "创建新用户，account和password为必填项",
    request: { body: { content: { "application/json": { schema: CreateUserSchema.shape.body } } } },
    responses: createApiResponse(UserSchema, "用户创建成功"),
});

// 更新用户信息接口
userRegistry.registerPath({
    method: "put",
    path: "/users/{id}",
    tags: ["User"],
    summary: "更新用户信息",
    description: "更新指定用户的信息，所有字段都是可选的",
    request: {
        params: UpdateUserSchema.shape.params,
        body: { content: { "application/json": { schema: UpdateUserSchema.shape.body } } }
    },
    responses: createApiResponse(UserSchema, "用户更新成功"),
});


// 删除用户接口
userRegistry.registerPath({
    method: "delete",
    path: "/users/{id}",
    tags: ["User"],
    summary: "删除用户",
    description: "删除指定用户，会自动删除相关的用户角色关系",
    request: { params: GetUserSchema.shape.params },
    responses: createApiResponse(z.object({ deleted: z.boolean() }), "用户删除成功"),
});

// 设置用户角色接口
userRegistry.registerPath({
    method: "put",
    path: "/users/{id}/roles",
    tags: ["User"],
    summary: "设置用户角色",
    description: "为指定用户设置角色列表（覆盖模式）",
    request: {
        params: SetUserRolesSchema.shape.params,
        body: {
            content: {
                "application/json": {
                    schema: SetUserRolesSchema.shape.body
                }
            }
        }
    },
    responses: createApiResponse(z.object({ success: z.boolean() }), "用户角色设置成功"),
});

userRegistry.registerPath({
    method: "post",
    path: "/users/login",
    tags: ["User"],
    summary: "用户登录",
    description: "用户账户密码登录，返回JWT token",
    request: { body: { content: { "application/json": { schema: LoginSchema.shape.body } } } },
    responses: createApiResponse(LoginResponseSchema, "登录成功"),
});

userRegistry.registerPath({
    method: "put",
    path: "/users/change-password",
    tags: ["User"],
    summary: "修改当前用户密码",
    description: "通过token验证身份，修改当前登录用户的密码",
    security: [{ bearerAuth: [] }],
    request: { body: { content: { "application/json": { schema: ChangeMyPasswordSchema.shape.body } } } },
    responses: createApiResponse(z.object({ success: z.boolean() }), "密码修改成功"),
});