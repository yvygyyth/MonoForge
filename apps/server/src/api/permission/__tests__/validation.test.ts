import { describe, expect, it, vi } from 'vitest'
import {
    CreatePermissionRouteSchema,
    UpdatePermissionRouteSchema,
    Method,
    PermissionType,
    AccessLevel
} from '@zjasjs/types'
import { permissionService } from '@/api/permission/service'

describe('Permission 功能测试', () => {
    describe('CreatePermissionRouteSchema 校验测试', () => {
        it('应该通过 - 创建新权限', () => {
            const testData = {
                body: {
                    name: '新权限',
                    type: PermissionType.MODULE,
                    access_level: AccessLevel.PRIVATE,
                    parent_id: 1
                }
            }

            const result = CreatePermissionRouteSchema.parse(testData)
            expect(result).toBeDefined()
            expect(result.body.name).toBe('新权限')
            expect(result.body.type).toBe(PermissionType.MODULE)
        })

        it('应该通过 - API权限数据', () => {
            const testData = {
                body: {
                    name: '用户登录',
                    type: PermissionType.API,
                    access_level: AccessLevel.PRIVATE,
                    meta: {
                        method: Method.POST,
                        route: '/users/login'
                    },
                    parent_id: 1
                }
            }

            const result = CreatePermissionRouteSchema.parse(testData)
            expect(result).toBeDefined()
            expect(result.body.type).toBe(PermissionType.API)
            expect((result.body.meta as { method: string }).method).toBe(Method.POST)
        })

        it('应该失败 - 无效的权限类型', () => {
            const testData = {
                body: {
                    name: '测试',
                    type: 'invalid_type' as any,
                    access_level: AccessLevel.PRIVATE
                }
            }

            expect(() => {
                CreatePermissionRouteSchema.parse(testData)
            }).toThrow()
        })

        it('应该失败 - 无效的访问级别', () => {
            const testData = {
                body: {
                    name: '测试',
                    type: PermissionType.MODULE,
                    access_level: 999 as any
                }
            }

            expect(() => {
                CreatePermissionRouteSchema.parse(testData)
            }).toThrow()
        })

        it('应该失败 - 缺少必需字段', () => {
            const testData = {
                body: {
                    // 缺少 name, type, access_level 等必需字段
                    method: Method.GET
                }
            }

            expect(() => {
                CreatePermissionRouteSchema.parse(testData)
            }).toThrow()
        })
    })

    describe('UpdatePermissionRouteSchema 校验测试', () => {
        it('应该通过 - 更新权限', () => {
            const testData = {
                params: { id: 1 },
                body: {
                    name: '用户模块',
                    type: PermissionType.MODULE,
                    access_level: AccessLevel.PRIVATE,
                    parent_id: null
                }
            }

            const result = UpdatePermissionRouteSchema.parse(testData)
            expect(result).toBeDefined()
            expect(result.params.id).toBe(1)
            expect(result.body.name).toBe('用户模块')
            expect(result.body.type).toBe(PermissionType.MODULE)
        })

        it('应该失败 - 缺少 id 参数', () => {
            const testData = {
                params: {},
                body: {
                    name: '测试',
                    type: PermissionType.MODULE,
                    access_level: AccessLevel.PRIVATE
                }
            }

            expect(() => {
                UpdatePermissionRouteSchema.parse(testData)
            }).toThrow()
        })
    })

    describe('Service层 createPermission 测试', () => {
        it('应该成功创建新权限', () => {
            // Mock repository 方法
            const mockCreatePermission = vi.spyOn(permissionService['permissionRepository'], 'createPermission')
            const mockPermission = {
                id: 1,
                name: '测试权限',
                type: PermissionType.MODULE,
                access_level: AccessLevel.PRIVATE,
                meta: null,
                parent_id: null,
                allowed_access_levels: 7,
                created_at: Date.now()
            }
            mockCreatePermission.mockReturnValue(mockPermission)

            const inputData = {
                name: '测试权限',
                type: PermissionType.MODULE,
                access_level: AccessLevel.PRIVATE
            }

            const result = permissionService.createPermission(inputData)

            expect(result).toBeDefined()
            expect(result.name).toBe('测试权限')
            expect(mockCreatePermission).toHaveBeenCalledWith(
                expect.objectContaining({
                    name: '测试权限',
                    type: PermissionType.MODULE,
                    access_level: AccessLevel.PRIVATE,
                    allowed_access_levels: expect.any(Number)
                })
            )

            mockCreatePermission.mockRestore()
        })

        it('应该拒绝创建 type=3 的权限', () => {
            const inputData = {
                name: '新API',
                type: PermissionType.API,
                access_level: AccessLevel.PRIVATE,
                meta: {
                    method: Method.POST,
                    route: '/new/api'
                }
            }

            expect(() => {
                permissionService.createPermission(inputData)
            }).toThrow('Cannot create permission with type 3')
        })
    })

    describe('Service层 updatePermission 测试', () => {
        it('应该成功更新现有权限', () => {
            // Mock repository 方法
            const mockFindPermissionById = vi.spyOn(permissionService['permissionRepository'], 'findPermissionById')
            const mockUpdatePermission = vi.spyOn(permissionService['permissionRepository'], 'updatePermission')

            const existingPermission = {
                id: 1,
                name: '现有权限',
                type: PermissionType.MODULE,
                access_level: AccessLevel.PRIVATE,
                meta: null,
                parent_id: null,
                allowed_access_levels: 7,
                created_at: Date.now()
            }

            mockFindPermissionById.mockReturnValue(existingPermission)
            mockUpdatePermission.mockReturnValue({ ...existingPermission, name: '更新后的权限' })

            const inputData = {
                id: 1,
                name: '更新后的权限',
                type: PermissionType.MODULE,
                access_level: AccessLevel.PRIVATE
            }

            const result = permissionService.updatePermission(inputData)

            expect(result).toBeDefined()
            expect(result.name).toBe('更新后的权限')
            expect(mockUpdatePermission).toHaveBeenCalledWith(
                expect.objectContaining({
                    id: 1,
                    name: '更新后的权限'
                })
            )

            mockFindPermissionById.mockRestore()
            mockUpdatePermission.mockRestore()
        })

        it('应该失败 - 权限不存在', () => {
            // Mock repository 方法
            const mockFindPermissionById = vi.spyOn(permissionService['permissionRepository'], 'findPermissionById')
            mockFindPermissionById.mockReturnValue(null)

            const inputData = {
                id: 999,
                name: '不存在的权限',
                type: PermissionType.MODULE,
                access_level: AccessLevel.PRIVATE
            }

            expect(() => {
                permissionService.updatePermission(inputData)
            }).toThrow('Permission not found')

            mockFindPermissionById.mockRestore()
        })

        it('应该正确处理 validateUpdatePermissionParams - type=3 权限', () => {
            // Mock repository 方法
            const mockFindPermissionById = vi.spyOn(permissionService['permissionRepository'], 'findPermissionById')

            const existingPermission = {
                id: 2,
                name: '用户登录',
                type: PermissionType.API,
                access_level: AccessLevel.PRIVATE,
                meta: JSON.stringify({
                    method: Method.POST,
                    route: '/users/login'
                }),
                parent_id: 1,
                allowed_access_levels: 4,
                created_at: Date.now()
            }

            mockFindPermissionById.mockReturnValue(existingPermission)

            const inputData = {
                id: 2,
                name: '更新后的登录',
                type: PermissionType.API,
                access_level: AccessLevel.PROTECTED
            }

            const result = permissionService.validateUpdatePermissionParams(inputData)

            // 对于 type=3 的权限，应该保留原有的字段
            expect(result).toBeDefined()
            expect(result.id).toBe(2)
            expect(result.name).toBe('更新后的登录')

            mockFindPermissionById.mockRestore()
        })
    })
})
