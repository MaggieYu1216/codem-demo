// DES-2 库存工具模块：判定 / 换算 / 筛选 / 导出全部收口于此（REQ-005）。
// 页面组件只做展示与交互，不得出现任何状态判定或金额换算逻辑。
import { WAREHOUSE_NAME, type InventoryItem } from "../data/inventory";

export type StockStatus = "out" | "low" | "normal";

/** 页面标签与 CSV 导出文案共用，保证 REQ-004 AC6 一致 */
export const STOCK_STATUS_LABEL: Record<StockStatus, string> = {
  out: "缺货",
  low: "预警",
  normal: "正常",
};

/** REQ-001 三分判定：0 → 缺货；>0 且 ≤安全库存 → 预警；其余 → 正常（异常数据不抛错） */
export function getStockStatus(item: InventoryItem): StockStatus {
  const { stock, safetyStock } = item ?? ({} as InventoryItem);
  if (typeof stock !== "number" || !Number.isFinite(stock) || stock < 0) {
    return "normal";
  }
  if (stock === 0) return "out";
  if (typeof safetyStock === "number" && Number.isFinite(safetyStock) && safetyStock > 0 && stock <= safetyStock) {
    return "low";
  }
  return "normal";
}

/** 分 → 元（两位小数）；非有限数字按 0 处理（REQ-005 AC2） */
export function formatYuan(fen: number): string {
  const value = typeof fen === "number" && Number.isFinite(fen) ? fen : 0;
  return (value / 100).toFixed(2);
}

export interface InventoryFilterCond {
  keyword: string;
  category: string;
  status: StockStatus | "all";
}

/** REQ-002 三条件 AND，作用于全量数据；空值即不筛选 */
export function filterInventory(items: InventoryItem[], cond: InventoryFilterCond): InventoryItem[] {
  const keyword = (cond?.keyword ?? "").trim().toLowerCase();
  const category = cond?.category ?? "all";
  const status = cond?.status ?? "all";
  return items.filter((item) => {
    if (keyword !== "") {
      const hitSku = item.sku.toLowerCase().includes(keyword);
      const hitName = item.name.toLowerCase().includes(keyword);
      if (!hitSku && !hitName) return false;
    }
    if (category !== "all" && item.category !== category) return false;
    if (status !== "all" && getStockStatus(item) !== status) return false;
    return true;
  });
}

/** RFC 4180 字段转义：含逗号/引号/换行的字段整体加引号并把内部引号双写 */
function escapeCsvField(field: string): string {
  if (/[",\r\n]/.test(field)) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
}

/** REQ-004 构建 CSV 文本：UTF-8 含 BOM；空入参仅 BOM+表头（Q5/Q6） */
export function buildInventoryCsv(items: InventoryItem[]): string {
  const header = ["SKU", "商品名称", "分类", "仓库", "库存", "安全库存", "库存状态", "单价", "库存金额"];
  const lines = [header.join(",")];
  for (const item of items ?? []) {
    const status = STOCK_STATUS_LABEL[getStockStatus(item)];
    lines.push(
      [
        escapeCsvField(item.sku),
        escapeCsvField(item.name),
        escapeCsvField(item.category),
        escapeCsvField(WAREHOUSE_NAME[item.warehouse] ?? item.warehouse),
        String(item.stock),
        String(item.safetyStock),
        status,
        formatYuan(item.priceFen),
        formatYuan(item.stock * item.priceFen),
      ].join(","),
    );
  }
  return `\uFEFF${lines.join("\r\n")}`;
}

/** REQ-004 下载当前筛选结果全集；文件名 库存-YYYYMMDD.csv（本地日期，Q8） */
export function downloadInventoryCsv(items: InventoryItem[]): void {
  const csv = buildInventoryCsv(items);
  const now = new Date();
  const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `库存-${date}.csv`;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
