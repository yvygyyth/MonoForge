import { randomInt } from "crypto";

/**
 * 生成一个 15 位安全数字 ID
 * 范围：[10^14, 3.81474976710655e14) 保证 15 位，且满足 randomInt 的 2^48-1 差值限制
 */
export function numericId16(): number {
    const MIN = 100_000_000_000_000; // 1e14（15位）
    const MAX_DIFF = 281_474_976_710_655; // 2^48 - 1
    const MAX_EXCLUSIVE = MIN + MAX_DIFF; // 独占上界，确保 (max - min) <= 2^48 - 1
    return randomInt(MIN, MAX_EXCLUSIVE);
}