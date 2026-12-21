import { describe, expect, it } from "vitest";
import { getStockStatus, formatCentsToYuan } from "./inventory";
import type { InventoryItem } from "../data/inventory";
import { buildInventoryCsv } from "./inventoryCsv";

describe("getStockStatus 状态判定（REQ-001）", () => {
  it("stock 为 0 判缺货", () => {
    expect(getStockStatus(0, 40)).toBe("out_of_stock");
  });

  it("stock 为负数或非法值防御性按 0 处理判缺货", () => {
    expect(getStockStatus(-5, 40)).toBe("out_of_stock");
    expect(getStockStatus(Number.NaN, 40)).toBe("out_of_stock");
  });

  it("0 < stock < safetyStock 判预警", () => {
    expect(getStockStatus(5, 50)).toBe("warning");
  });

  it("stock 等于 safetyStock 判预警（等于安全库存算预警）", () => {
    expect(getStockStatus(50, 50)).toBe("warning");
  });

  it("stock 大于 safetyStock 判正常", () => {
    expect(getStockStatus(90, 40)).toBe("normal");
  });

  it("safetyStock 缺失 / 0 / null / 非数字时判正常且不报错", () => {
    expect(getStockStatus(320, 0)).toBe("normal");
    expect(getStockStatus(320)).toBe("normal");
    expect(getStockStatus(320, null)).toBe("normal");
    expect(getStockStatus(320, Number.NaN)).toBe("normal");
  });

  it("stock 与 safetyStock 同为 0 时缺货优先", () => {
    expect(getStockStatus(0, 0)).toBe("out_of_stock");
  });
});

describe("formatCentsToYuan 分转元", () => {
  it("常规金额两位小数", () => {
    expect(formatCentsToYuan(1250)).toBe("12.50");
    expect(formatCentsToYuan(15)).toBe("0.15");
    expect(formatCentsToYuan(105000)).toBe("1050.00");
  });

  it("零与非法输入返回 0.00", () => {
    expect(formatCentsToYuan(0)).toBe("0.00");
    expect(formatCentsToYuan(Number.NaN)).toBe("0.00");
  });

  it("负数金额保留符号", () => {
    expect(formatCentsToYuan(-5)).toBe("-0.05");
  });
});

describe("buildInventoryCsv 导出（DES-05）", () => {
  const rows: InventoryItem[] = [
    {
      sku: "SKU-T0001",
      name: '含,逗号"引号"商品',
      category: "标准件",
      warehouse: "华东一号仓",
      stock: 0,
      safetyStock: 40,
      unitPrice: 1250,
    },
    {
      sku: "SKU-T0002",
      name: "深沟球轴承 6205",
      category: "标准件",
      warehouse: "华东一号仓",
      stock: 50,
      safetyStock: 50,
      unitPrice: 2350,
    },
  ];

  it("带 UTF-8 BOM，CRLF 行分隔并以 CRLF 结尾", () => {
    const { content } = buildInventoryCsv(rows);
    expect(content.startsWith("\uFEFF")).toBe(true);
    expect(content.endsWith("\r\n")).toBe(true);
    expect(content).not.toContain("\n\r");
  });

  it("表头 9 列且行数等于输入条数", () => {
    const { content } = buildInventoryCsv(rows);
    const lines = content.slice(1).split("\r\n").filter((line) => line.length > 0);
    expect(lines).toHaveLength(1 + rows.length);
    expect(lines[0].split(",")).toHaveLength(9);
    expect(lines[0]).toContain("单价(元)");
  });

  it("字段按 RFC 4180 转义：含逗号/引号/换行的值加引号且内部引号翻倍", () => {
    const { content } = buildInventoryCsv(rows);
    const row = content.split("\r\n")[1];
    expect(row).toContain('"含,逗号""引号""商品"');
  });

  it("行内含状态文案、金额两位小数（分域计算）", () => {
    const lines = buildInventoryCsv(rows).content.split("\r\n");
    expect(lines[1]).toContain("缺货");
    expect(lines[1]).toContain("12.50");
    expect(lines[2]).toContain("预警");
    expect(lines[2]).toContain(",23.50,1175.00");
  });

  it("空表仅输出表头行", () => {
    const { content } = buildInventoryCsv([]);
    const lines = content.slice(1).split("\r\n").filter((line) => line.length > 0);
    expect(lines).toHaveLength(1);
  });

  it("文件名为 库存-YYYYMMDD.csv（本地日期）", () => {
    const date = new Date(2026, 11, 21);
    expect(buildInventoryCsv(rows, date).filename).toBe("库存-20261221.csv");
  });
});
