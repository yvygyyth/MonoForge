import { beforeAll, describe, expect, it } from "vitest";

import type { User, CreateUserParams, UpdateUserParams, QueryUsersParams } from "@/api/user/model";
import { UserService, AuthService } from "@/api/user/service";
import { dbManager } from "@/db";

describe("UserService", () => {
	let userService: UserService;

	beforeAll(() => {
		// 数据库在 dbManager 构造时已初始化
		expect(dbManager.getDB()).toBeDefined();
		userService = new UserService();
	});


	describe("queryUsers", () => {
		// it("should filter users by account name", async () => {
		// 	// Arrange
		// 	const uniquePrefix = `filter_account_${Date.now()}`;
		// 	const targetUser = await userService.createUser({
		// 		account: `${uniquePrefix}_target`,
		// 		password: "password123",
		// 		nickname: "目标用户"
		// 	});

		// 	await userService.createUser({
		// 		account: `${uniquePrefix}_other`,
		// 		password: "password123",
		// 		nickname: "其他用户"
		// 	});

		// 	const params: QueryUsersParams = {
		// 		account: `${uniquePrefix}_target`
		// 	};

		// 	// Act
		// 	const result = userService.queryUsers(params);

		// 	// Assert
		// 	expect(result).toBeDefined();
		// 	expect(result.data.length).toBeGreaterThan(0);
		// 	const foundUser = result.data.find(user => user.account === targetUser.account);
		// 	expect(foundUser).toBeDefined();
		// 	expect(foundUser?.account).toBe(targetUser.account);
		// });

		// it("should filter users by nickname", async () => {
		// 	// Arrange
		// 	const uniquePrefix = `filter_nickname_${Date.now()}`;
		// 	const targetNickname = `${uniquePrefix}_目标昵称`;
		// 	const targetUser = await userService.createUser({
		// 		account: `${uniquePrefix}_user`,
		// 		password: "password123",
		// 		nickname: targetNickname
		// 	});

		// 	await userService.createUser({
		// 		account: `${uniquePrefix}_other`,
		// 		password: "password123",
		// 		nickname: `${uniquePrefix}_其他昵称`
		// 	});

		// 	const params: QueryUsersParams = {
		// 		nickname: targetNickname
		// 	};

		// 	// Act
		// 	const result = userService.queryUsers(params);

		// 	// Assert
		// 	expect(result).toBeDefined();
		// 	expect(result.data.length).toBeGreaterThan(0);
		// 	const foundUser = result.data.find(user => user.nickname === targetNickname);
		// 	expect(foundUser).toBeDefined();
		// 	expect(foundUser?.nickname).toBe(targetNickname);
		// });

		// it("should filter users by time range", async () => {
		// 	// Arrange
		// 	const beforeTime = Math.floor(Date.now() / 1000) - 60; // 1分钟前

		// 	// 创建一个用户
		// 	const testUser = await userService.createUser({
		// 		account: `time_filter_${Date.now()}`,
		// 		password: "password123",
		// 		nickname: "时间过滤测试用户"
		// 	});

		// 	const afterTime = Math.floor(Date.now() / 1000) + 60; // 1分钟后

		// 	const params: QueryUsersParams = {
		// 		timeRange: [beforeTime, afterTime]
		// 	};

		// 	// Act
		// 	const result = userService.queryUsers(params);

		// 	// Assert
		// 	expect(result).toBeDefined();
		// 	expect(result.data.length).toBeGreaterThan(0);
		// 	const foundUser = result.data.find(user => user.account === testUser.account);
		// 	expect(foundUser).toBeDefined();
		// });

		// it("should return empty results when no users match filters", async () => {
		// 	// Arrange
		// 	const params: QueryUsersParams = {
		// 		account: `nonexistent_user_${Date.now()}`
		// 	};

		// 	// Act
		// 	const result = userService.queryUsers(params);

		// 	// Assert
		// 	expect(result).toBeDefined();
		// 	expect(result.data).toBeInstanceOf(Array);
		// 	expect(result.data.length).toBe(0);
		// 	expect(result.total).toBe(0);
		// });

		// it("should handle repository errors gracefully", async () => {
		// 	// Arrange
		// 	const userServiceWithMockRepo = new UserService({
		// 		queryUsersByParams: () => {
		// 			throw new Error("Database connection failed");
		// 		}
		// 	} as any);

		// 	const params: QueryUsersParams = {};

		// 	// Act & Assert
		// 	expect(() => userServiceWithMockRepo.queryUsers(params)).toThrow("Error querying users: Database connection failed");
		// });

		// it("should combine multiple filters correctly", async () => {
		// 	// Arrange
		// 	const uniquePrefix = `multi_filter_${Date.now()}`;
		// 	const targetAccount = `${uniquePrefix}_account`;
		// 	const targetNickname = `${uniquePrefix}_nickname`;

		// 	const targetUser = await userService.createUser({
		// 		account: targetAccount,
		// 		password: "password123",
		// 		nickname: targetNickname
		// 	});

		// 	// 创建一个不匹配的用户
		// 	await userService.createUser({
		// 		account: `${uniquePrefix}_different`,
		// 		password: "password123",
		// 		nickname: `${uniquePrefix}_different_nickname`
		// 	});

		// 	const params: QueryUsersParams = {
		// 		account: targetAccount,
		// 		nickname: targetNickname,
		// 		page: 1,
		// 		limit: 10
		// 	};

		// 	// Act
		// 	const result = userService.queryUsers(params);

		// 	// Assert
		// 	expect(result).toBeDefined();
		// 	expect(result.data.length).toBeGreaterThan(0);
		// 	const foundUser = result.data.find(user =>
		// 		user.account === targetAccount && user.nickname === targetNickname
		// 	);
		// 	expect(foundUser).toBeDefined();
		// 	expect(foundUser?.account).toBe(targetAccount);
		// 	expect(foundUser?.nickname).toBe(targetNickname);
		// });
	});
});