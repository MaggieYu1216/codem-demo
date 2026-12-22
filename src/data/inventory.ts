/**
 * 库存 mock 数据层（DES-03）
 * 前端持有全量数据、本地筛选分页（需求 Q7 默认）。
 * 由少量手工边界样例（缺货 / 预警 / 等于安全库存 / 正常 / 异常 safetyStock）
 * + 程序化扩充构成；将来接后端时仅替换此层。
 */

export interface InventoryItem {
  sku: string;
  name: string;
  category: string;
  warehouse: string; // 中文名
  stock: number; // 库存
  safetyStock: number; // 安全库存
  unitPrice: number; // 单价，单位：分（分存储约定）
}

/** 手工边界样例：覆盖验收所需的状态分支 */
const boundaryItems: InventoryItem[] = [
  { sku: "SKU-B0001", name: "氟橡胶密封圈 40mm", category: "标准件", warehouse: "华东一号仓", stock: 0, safetyStock: 40, unitPrice: 1250 },
  { sku: "SKU-B0002", name: "不锈钢螺栓 M6×20", category: "标准件", warehouse: "华北备件仓", stock: 5, safetyStock: 50, unitPrice: 80 },
  { sku: "SKU-B0003", name: "深沟球轴承 6205", category: "标准件", warehouse: "华东一号仓", stock: 50, safetyStock: 50, unitPrice: 2350 },
  { sku: "SKU-B0004", name: "六角螺母 M8", category: "标准件", warehouse: "西南枢纽仓", stock: 320, safetyStock: 80, unitPrice: 60 },
  { sku: "SKU-B0005", name: "标签纸卷 100×50", category: "包装耗材", warehouse: "华南中心仓", stock: 0, safetyStock: 0, unitPrice: 450 },
  { sku: "SKU-B0006", name: "缓冲气泡膜 50cm", category: "包装耗材", warehouse: "华南中心仓", stock: 12, safetyStock: 0, unitPrice: 320 },
  { sku: "SKU-B0007", name: "防静电手套 L 码", category: "防护用品", warehouse: "华北备件仓", stock: 18, safetyStock: 60, unitPrice: 900 },
  { sku: "SKU-B0008", name: "安全护目镜", category: "防护用品", warehouse: "华东一号仓", stock: 90, safetyStock: 40, unitPrice: 4700 },
  { sku: "SKU-B0009", name: "贴片电容 104/50V", category: "电子元件", warehouse: "华南中心仓", stock: 2400, safetyStock: 800, unitPrice: 15 },
  { sku: "SKU-B0010", name: "功率继电器 5V/10A", category: "电子元件", warehouse: "西南枢纽仓", stock: 66, safetyStock: 120, unitPrice: 680 },
  { sku: "SKU-B0011", name: "热敏电阻 10kΩ", category: "电子元件", warehouse: "华北备件仓", stock: 3, safetyStock: 3, unitPrice: 210 },
  { sku: "SKU-B0012", name: "A4 复印纸 500 张", category: "办公用品", warehouse: "华东一号仓", stock: 48, safetyStock: 24, unitPrice: 2800 },
];

const categories = ["标准件", "电子元件", "防护用品", "办公用品", "包装耗材"] as const;
const warehouses = ["华东一号仓", "华南中心仓", "西南枢纽仓", "华北备件仓"] as const;
const baseNames = ["内六角扳手", "工业传感器", "LED 指示灯", "绝缘胶带", "档案盒", "束带扎带", "直流散热风扇", "防水接线端子", "墨盒碳粉", "警示标识贴"] as const;

const pad = (value: number, length = 4) => String(value).padStart(length, "0");

/** 程序化扩充：按索引取模轮转，稳定覆盖 缺货/预警(含等于安全库存)/正常 三种分布 */
const generatedItems: InventoryItem[] = Array.from({ length: 228 }, (_, index) => {
  const safetyStock = 20 + (index % 9) * 10; // 20..100
  const stockByPhase = [0, safetyStock, Math.max(1, safetyStock - 1 - (index % 3)), safetyStock * 2 + 15][index % 4];
  return {
    sku: `SKU-${pad(1000 + index)}`,
    name: `${baseNames[index % baseNames.length]} ${pad(100 + index)}`,
    category: categories[index % categories.length],
    warehouse: warehouses[index % warehouses.length],
    stock: stockByPhase,
    safetyStock,
    unitPrice: 35 + (index % 25) * 47, // 分
  } satisfies InventoryItem;
});

export const inventoryItems: InventoryItem[] = [...boundaryItems, ...generatedItems];
