// DES-1 库存数据层：类型定义 + mock 全量数据（一期唯一数据来源，Q7 方案 A）
// 金额字段一律以分（整数）存储，仅展示/导出时转元（REQ-005 约定）。

export type WarehouseId = "wh-east" | "wh-south" | "wh-north";

export const WAREHOUSE_NAME: Record<WarehouseId, string> = {
  "wh-east": "华东仓",
  "wh-south": "华南仓",
  "wh-north": "北方仓",
};

export interface InventoryItem {
  sku: string;
  name: string;
  category: string;
  warehouse: WarehouseId;
  stock: number;
  safetyStock: number;
  priceFen: number;
}

// mock 数据显式覆盖：缺货(=0)、预警(<安全)、预警边界(=安全)、正常(>安全)、
// safetyStock=0 的正常边界、多分类、多仓库、非整元单价（如 1999 = ¥19.99）。
export const INVENTORY_ITEMS: InventoryItem[] = [
  { sku: "SKU-1001", name: "无线蓝牙耳机", category: "数码配件", warehouse: "wh-east", stock: 0, safetyStock: 20, priceFen: 19900 },
  { sku: "SKU-1002", name: "USB-C 快充数据线", category: "数码配件", warehouse: "wh-south", stock: 15, safetyStock: 30, priceFen: 1999 },
  { sku: "SKU-1003", name: "机械键盘 87 键", category: "数码配件", warehouse: "wh-north", stock: 40, safetyStock: 40, priceFen: 32900 },
  { sku: "SKU-1004", name: "降噪头戴耳机", category: "数码配件", warehouse: "wh-east", stock: 66, safetyStock: 25, priceFen: 89900 },
  { sku: "SKU-1005", name: "无线充电底座", category: "数码配件", warehouse: "wh-south", stock: 8, safetyStock: 12, priceFen: 4990 },
  { sku: "SKU-2001", name: "陶瓷马克杯 380ml", category: "家居日用", warehouse: "wh-east", stock: 0, safetyStock: 50, priceFen: 2590 },
  { sku: "SKU-2002", name: "纯棉浴巾套装", category: "家居日用", warehouse: "wh-north", stock: 35, safetyStock: 35, priceFen: 7900 },
  { sku: "SKU-2003", name: "香薰精油蜡烛", category: "家居日用", warehouse: "wh-south", stock: 120, safetyStock: 40, priceFen: 3500 },
  { sku: "SKU-2004", name: "折叠收纳箱 45L", category: "家居日用", warehouse: "wh-east", stock: 22, safetyStock: 60, priceFen: 4590 },
  { sku: "SKU-2005", name: "不锈钢保温杯", category: "家居日用", warehouse: "wh-north", stock: 90, safetyStock: 0, priceFen: 5990 },
  { sku: "SKU-3001", name: "冻干咖啡 30 杯", category: "食品饮料", warehouse: "wh-south", stock: 0, safetyStock: 80, priceFen: 8900 },
  { sku: "SKU-3002", name: "坚果混合装 500g", category: "食品饮料", warehouse: "wh-east", stock: 45, safetyStock: 45, priceFen: 3288 },
  { sku: "SKU-3003", name: "气泡水 12 罐装", category: "食品饮料", warehouse: "wh-north", stock: 260, safetyStock: 100, priceFen: 4900 },
  { sku: "SKU-3004", name: "手冲挂耳咖啡礼盒", category: "食品饮料", warehouse: "wh-south", stock: 18, safetyStock: 36, priceFen: 12900 },
  { sku: "SKU-3005", name: "黑巧克力 85%", category: "食品饮料", warehouse: "wh-east", stock: 5, safetyStock: 25, priceFen: 2190 },
  { sku: "SKU-4001", name: "中性签字笔 0.5mm", category: "办公用品", warehouse: "wh-north", stock: 0, safetyStock: 200, priceFen: 150 },
  { sku: "SKU-4002", name: "A4 复印纸 500 张", category: "办公用品", warehouse: "wh-east", stock: 78, safetyStock: 78, priceFen: 1680 },
  { sku: "SKU-4003", name: "软面笔记本 B5", category: "办公用品", warehouse: "wh-south", stock: 310, safetyStock: 120, priceFen: 880 },
  { sku: "SKU-4004", name: "桌面文件收纳架", category: "办公用品", warehouse: "wh-north", stock: 14, safetyStock: 30, priceFen: 2990 },
  { sku: "SKU-4005", name: "白板笔三色装", category: "办公用品", warehouse: "wh-east", stock: 96, safetyStock: 40, priceFen: 990 },
  { sku: "SKU-5001", name: "连帽卫衣 M 码", category: "服饰", warehouse: "wh-south", stock: 0, safetyStock: 15, priceFen: 15900 },
  { sku: "SKU-5002", name: "精梳棉 T 恤 L 码", category: "服饰", warehouse: "wh-east", stock: 60, safetyStock: 60, priceFen: 6900 },
  { sku: "SKU-5003", name: "弹力休闲长裤", category: "服饰", warehouse: "wh-north", stock: 140, safetyStock: 50, priceFen: 19900 },
  { sku: "SKU-5004", name: "轻薄羽绒服", category: "服饰", warehouse: "wh-south", stock: 9, safetyStock: 20, priceFen: 45900 },
  { sku: "SKU-5005", name: "运动短袜五双装", category: "服饰", warehouse: "wh-east", stock: 200, safetyStock: 0, priceFen: 2590 },
  { sku: "SKU-6001", name: "氨基酸洁面乳", category: "美妆个护", warehouse: "wh-north", stock: 0, safetyStock: 40, priceFen: 5900 },
  { sku: "SKU-6002", name: "玻尿酸保湿面膜 10 片", category: "美妆个护", warehouse: "wh-east", stock: 28, safetyStock: 28, priceFen: 8900 },
  { sku: "SKU-6003", name: "防晒霜 SPF50+", category: "美妆个护", warehouse: "wh-south", stock: 150, safetyStock: 60, priceFen: 11900 },
  { sku: "SKU-6004", name: "护发精油 100ml", category: "美妆个护", warehouse: "wh-north", stock: 6, safetyStock: 18, priceFen: 6500 },
  { sku: "SKU-6005", name: "沐浴露 750ml", category: "美妆个护", warehouse: "wh-east", stock: 88, safetyStock: 35, priceFen: 3290 },
  { sku: "SKU-7001", name: "宠物自动喂食器", category: "宠物用品", warehouse: "wh-south", stock: 3, safetyStock: 10, priceFen: 25900 },
  { sku: "SKU-7002", name: "猫抓板瓦楞纸", category: "宠物用品", warehouse: "wh-north", stock: 47, safetyStock: 20, priceFen: 2900 },
];
