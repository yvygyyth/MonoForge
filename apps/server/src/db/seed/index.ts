import { SYSTEM_CONSTANTS } from '@/types/constants'
import type { Express } from 'express'
import { initPermissionSeed } from './001_init_permission'
import { initRoleSeed } from './002_init_role'
import { initUserSeed } from './003_init_user'

function initPermissions(app: Express): number[] {
    return initPermissionSeed(app)
}

export async function seedDatabase(app: Express): Promise<void> {
    const permissions = initPermissions(app)
    initRoleSeed(permissions)
    initUserSeed()
}

export { SYSTEM_CONSTANTS }
