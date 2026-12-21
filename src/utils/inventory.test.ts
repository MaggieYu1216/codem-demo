import { describe, expect, it } from "vitest";
import type { InventoryItem } from "../data/inventory";
import { INVENTORY_ITEMS, WAREHOUSE_NAME } from "../data/inventory";
import {
  buildInventoryCsv,
  filterInventory,
  formatYuan,
  getStockStatus,
  STOCK_STATUS_LABEL,
} from "./inventory";

const item = (overrides: Partial<InventoryItem>): InventoryItem => ({
  sku: "SKU-TEST",
  name: "测试商品",
  category: "测试分类",
  warehouse: "wh-east",
  stock: 10,
  safetyStock: 5,
  priceFen: 1999,
  ...overrides,
});

describe("getStockStatus（REQ-001 判定规则）", () => {
  it("库存=0 → out", () => {
    expect(getStockStatus(item({ stock: 0, safetyStock: 10 }))).toBe("out");
  });

  it("库存>0 且<安全库存 → low", () => {
    expect(getStockStatus(item({ stock: 5, safetyStock: 10 }))).toBe("low");
  });

  it("库存=安全库存（>0）→ low（含等于边界）", () => {
    expect(getStockStatus(item({ stock: 10, safetyStock: 10 }))).toBe("low");
  });

  it("库存>安全库存 → normal", () => {
    expect(getStockStatus(item({ stock: 11, safetyStock: 10 }))).toBe("normal");
  });

  it("safetyStock 缺失/为 0/非数字且库存>0 → normal", () => {
    expect(getStockStatus(item({ stock: 3, safetyStock: 0 }))).toBe("normal");
    expect(getStockStatus(item({ stock: 3, safetyStock: NaN }))).toBe("normal");
    expect(
      getStockStatus(item({ stock: 3, safetyStock: null as unknown as number })),
    ).toBe("normal");
    expect(
      getStockStatus(item({ stock: 3, safetyStock: undefined as unknown as number })),
    ).toBe("normal");
  });

  it("stock null/非数字/负数 → normal 且不抛错", () => {
    expect(
      getStockStatus(item({ stock: null as unknown as number })),
    ).toBe("normal");
    expect(getStockStatus(item({ stock: NaN }))).toBe("normal");
    expect(getStockStatus(item({ stock: Number("abc") }))).toBe("normal");
    expect(getStockStatus(item({ stock: -5 }))).toBe("normal");
  });
});

describe("formatYuan（REQ-005 金额约定）", () => {
  it("0 → \"0.00\"", () => {
    expect(formatYuan(0)).toBe("0.00");
  });

  it("1999 → \"19.99\"", () => {
    expect(formatYuan(1999)).toBe("19.99");
  });

  it("1 → \"0.01\"", () => {
    expect(formatYuan(1)).toBe("0.01");
  });

  it("非有限数字 → \"0.00\"", () => {
    expect(formatYuan(NaN)).toBe("0.00");
    expect(formatYuan(Infinity)).toBe("0.00");
    expect(formatYuan(null as unknown as number)).toBe("0.00");
  });
});

describe("filterInventory（REQ-002 三条件 AND）", () => {
  const all = "all" as const;
  const noCond = { keyword: "", category: "all", status: all };

  it("空条件返回全量", () => {
    expect(filterInventory(INVENTORY_ITEMS, noCond)).toHaveLength(INVENTORY_ITEMS.length);
  });

  it("关键字命中 SKU 或名称（不区分大小写）", () => {
    const bySku = filterInventory(INVENTORY_ITEMS, { keyword: "sku-1001", category: "all", status: all });
    expect(bySku).toHaveLength(1);
    const byName = filterInventory(INVENTORY_ITEMS, { keyword: "耳机", category: "all", status: all });
    expect(byName.length).toBeGreaterThanOrEqual(2);
  });

  it("关键字 trim 后为空串视为不筛选", () => {
    expect(filterInventory(INVENTORY_ITEMS, { keyword: "   ", category: "all", status: all })).toHaveLength(
      INVENTORY_ITEMS.length,
    );
  });

  it("分类精确匹配", () => {
    const result = filterInventory(INVENTORY_ITEMS, { keyword: "", category: "食品饮料", status: all });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((i) => i.category === "食品饮料")).toBe(true);
  });

  it("状态筛选复用同一判定", () => {
    const result = filterInventory(INVENTORY_ITEMS, { keyword: "", category: "all", status: "out" });
    expect(result.every((i) => getStockStatus(i) === "out")).toBe(true);
    expect(result.length).toBe(INVENTORY_ITEMS.filter((i) => getStockStatus(i) === "out").length);
  });

  it("三条件 AND 叠加（分类+预警）", () => {
    const result = filterInventory(INVENTORY_ITEMS, { keyword: "", category: "数码配件", status: "low" });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((i) => i.category === "数码配件" && getStockStatus(i) === "low")).toBe(true);
  });

  it("清空任一条件后其余条件仍生效", () => {
    const both = filterInventory(INVENTORY_ITEMS, { keyword: "装", category: "食品饮料", status: all });
    const onlyKeyword = filterInventory(INVENTORY_ITEMS, { keyword: "装", category: "all", status: all });
    expect(both.length).toBeLessThan(onlyKeyword.length);
    expect(both.every((i) => i.name.includes("装") && i.category === "食品饮料")).toBe(true);
    expect(onlyKeyword.every((i) => i.name.includes("装"))).toBe(true);
  });
});

describe("buildInventoryCsv（REQ-004 导出）", () => {
  it("首字符为 BOM，表头 9 列齐全", () => {
    const csv = buildInventoryCsv([]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv.slice(1).split("\r\n")).toEqual([
      "SKU,商品名称,分类,仓库,库存,安全库存,库存状态,单价,库存金额",
    ]);
  });

  it("行数=入参数；金额/仓库/状态文案正确", () => {
    const items = [
      item({ sku: "SKU-A", name: "商品A", category: "c1", warehouse: "wh-east", stock: 0, safetyStock: 10, priceFen: 1999 }),
      item({ sku: "SKU-B", name: "商品B", category: "c2", warehouse: "wh-south", stock: 15, safetyStock: 30, priceFen: 100 }),
      item({ sku: "SKU-C", name: "商品C", category: "c3", warehouse: "wh-north", stock: 50, safetyStock: 20, priceFen: 1 }),
    ];
    const csv = buildInventoryCsv(items);
    const lines = csv.slice(1).split("\r\n");
    expect(lines).toHaveLength(4);
    const [a, b, c] = lines.slice(1).map((line) => line.split(","));
    expect(a).toEqual(["SKU-A", "商品A", "c1", "华东仓", "0", "10", "缺货", "19.99", "0.00"]);
    expect(b).toEqual(["SKU-B", "商品B", "c2", "华南仓", "15", "30", "预警", "1.00", "15.00"]);
    expect(c).toEqual(["SKU-C", "商品C", "c3", "北方仓", "50", "20", "正常", "0.01", "0.50"]);
  });

  it("状态文案与 STOCK_STATUS_LABEL 一致", () => {
    const items = [
      item({ stock: 0 }),
      item({ stock: 5, safetyStock: 10 }),
      item({ stock: 20, safetyStock: 10 }),
    ];
    const lines = buildInventoryCsv(items).slice(1).split("\r\n").slice(1);
    lines.forEach((line, index) => {
      const status = getStockStatus(items[index]);
      expect(line.split(",")[6]).toBe(STOCK_STATUS_LABEL[status]);
    });
  });

  it("含逗号字段正确加引号转义（RFC 4180：仅含逗号/引号/换行的字段按需加引号）", () => {
    const csv = buildInventoryCsv([
      item({ sku: "SKU-D", name: '含,逗号"引号"商品', category: "c", warehouse: "wh-east", stock: 3, safetyStock: 0, priceFen: 100 }),
    ]);
    const line = csv.slice(1).split("\r\n")[1];
    expect(line.startsWith('SKU-D,"含,逗号""引号""商品",c,华东仓,3,0,正常,1.00,3.00')).toBe(true);
  });

  it("仓库导出为中文名", () => {
    const csv = buildInventoryCsv([item({ warehouse: "wh-north" })]);
    expect(csv).toContain(WAREHOUSE_NAME["wh-north"]);
  });
});
