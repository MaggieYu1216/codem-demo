/**
 * 库存工具模块（DES-01）
 * 唯一库存状态判定入口 + 金额分转元，展示 / 筛选 / 统计 / 导出共用。
 * 纯函数、无副作用；金额始终以分存储，仅在本模块出口转元。
 */

export type StockStatus = "out_of_stock" | "warning" | "normal";

/** 状态 → 页面标签与导出文案（缺货/预警/正常），两处共用保证一致 */
export const STATUS_LABEL: Record<StockStatus, string> = {
  out_of_stock: "缺货",
  warning: "预警",
  normal: "正常",
};

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

/**
 * 唯一判定入口（严格对应 REQ-001 与需求 §5.2）：
 * 1. stock === 0（含 NaN/null/undefined 等非法值防御性按 0）→ out_of_stock；
 * 2. safetyStock 为有效正数时：0 < stock <= safetyStock → warning（等于安全库存算预警）；
 *    stock > safetyStock → normal；
 * 3. safetyStock 缺失 / 0 / null / 非数字 → normal（不报错）。
 */
export function getStockStatus(stock: number, safetyStock?: number | null): StockStatus {
  const safeStock = isFiniteNumber(stock) ? stock : 0;
  if (safeStock <= 0) return "out_of_stock";
  if (!isFiniteNumber(safetyStock) || safetyStock <= 0) return "normal";
  return safeStock <= safetyStock ? "warning" : "normal";
}

/** 分 → 元（两位小数），展示与导出共用；非法输入返回 "0.00" */
export function formatCentsToYuan(cents: number): string {
  if (!isFiniteNumber(cents)) return "0.00";
  return (cents / 100).toFixed(2);
}
