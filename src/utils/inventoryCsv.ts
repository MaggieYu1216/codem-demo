/**
 * 库存 CSV 导出构建（DES-05）
 * 输入为当前筛选条件下全部商品（非当前页、含正常商品）。
 * UTF-8 含 BOM 防中文乱码；字段按 RFC 4180 转义；
 * 金额在分域计算，仅导出边界经 formatCentsToYuan 转元。
 */

import { getStockStatus, STATUS_LABEL, formatCentsToYuan } from "./inventory";
import type { InventoryItem } from "../data/inventory";

const escapeCsvField = (value: string): string => {
  if (/[",\r\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
};

export function buildInventoryCsv(
  rows: InventoryItem[],
  date: Date = new Date(),
): { filename: string; content: string } {
  const header = [
    "SKU",
    "商品名称",
    "分类",
    "仓库",
    "库存",
    "安全库存",
    "库存状态",
    "单价(元)",
    "库存金额(元)",
  ];

  const lines = [header.map(escapeCsvField).join(",")];
  for (const item of rows) {
    const stockAmountCents = item.stock * item.unitPrice; // 分域计算
    const cells = [
      item.sku,
      item.name,
      item.category,
      item.warehouse,
      String(item.stock),
      String(item.safetyStock),
      STATUS_LABEL[getStockStatus(item.stock, item.safetyStock)],
      formatCentsToYuan(item.unitPrice),
      formatCentsToYuan(stockAmountCents),
    ];
    lines.push(cells.map(escapeCsvField).join(","));
  }

  const content = `\uFEFF${lines.join("\r\n")}\r\n`;
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return { filename: `库存-${year}${month}${day}.csv`, content };
}
