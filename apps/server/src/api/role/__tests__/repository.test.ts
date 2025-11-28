import { beforeAll, describe, expect, it } from "vitest";
import type { GetRolesPageParams } from "@/api/role/model";
import { RoleRepository } from "@/api/role/repository";
import { dbManager } from "@/db";

describe("RoleRepository", () => {
    let roleRepository: RoleRepository;

    beforeAll(() => {
        // 数据库在 dbManager 构造时已初始化
        expect(dbManager.getDB()).toBeDefined();
        roleRepository = new RoleRepository();
    });

    describe("queryRolesByParams", () => {
        it("should return paginated roles with permissions", () => {
            // Arrange
            const params: GetRolesPageParams = {
                page: 1,
                limit: 10,
                keyword: "",
                time_range: ['1757055344', '1758351344']
            };

            // Act
            const result = roleRepository.queryRolesByParams(params);

            // Assert
            expect(result).toBeDefined();
            expect(result.data).toBeDefined();
            expect(result.total).toBeDefined();
            expect(Array.isArray(result.data)).toBe(true);
            expect(typeof result.total).toBe("number");
            expect(result.total).toBeGreaterThanOrEqual(0);
            expect(result.data.length).toBeLessThanOrEqual(10);
            console.log('result.data', result.data);

            console.log('dbManager.getPath()', dbManager.getPath());
            // 验证返回的角色包含权限信息
            result.data.forEach(role => {
                expect(role.id).toBeDefined();
                expect(role.name).toBeDefined();
                expect(role.created_at).toBeDefined();
                expect(role.permissionIds).toBeDefined();
                expect(Array.isArray(role.permissionIds)).toBe(true);
            });
        });
    });
});
