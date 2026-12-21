import { useMemo, useState } from "react";
import { INVENTORY_ITEMS, WAREHOUSE_NAME, type InventoryItem } from "../data/inventory";
import {
  downloadInventoryCsv,
  formatYuan,
  filterInventory,
  getStockStatus,
  type StockStatus,
  STOCK_STATUS_LABEL,
} from "../utils/inventory";

// DES-3 库存列表页：组件只做展示与交互，判定/换算/筛选全部复用 utils/inventory（REQ-005）。

const PAGE_SIZES = [10, 20, 50];

function statusTagClass(status: StockStatus): string {
  if (status === "out") return "bg-red-100 text-red-700";
  if (status === "low") return "bg-orange-100 text-orange-700";
  return "bg-gray-100 text-gray-500";
}

function rowClass(status: StockStatus): string {
  if (status === "out") return "bg-red-50";
  if (status === "low") return "bg-orange-50";
  return "";
}

function InventoryRow({ item }: { item: InventoryItem }) {
  const status = getStockStatus(item);
  return (
    <tr className={rowClass(status)}>
      <td className="px-3 py-2 font-mono text-xs">{item.sku}</td>
      <td className="px-3 py-2">{item.name}</td>
      <td className="px-3 py-2">{item.category}</td>
      <td className="px-3 py-2">{WAREHOUSE_NAME[item.warehouse]}</td>
      <td className="px-3 py-2 text-right">{item.stock}</td>
      <td className="px-3 py-2 text-right">{item.safetyStock}</td>
      <td className="px-3 py-2 text-right">¥{formatYuan(item.priceFen)}</td>
      <td className="px-3 py-2 text-right">¥{formatYuan(item.stock * item.priceFen)}</td>
      <td className="px-3 py-2">
        <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${statusTagClass(status)}`}>
          {STOCK_STATUS_LABEL[status]}
        </span>
      </td>
    </tr>
  );
}

export default function InventoryPage() {
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState<StockStatus | "all">("all");
  const [pageSize, setPageSize] = useState(20);
  const [page, setPage] = useState(1);

  const categories = useMemo(
    () => Array.from(new Set(INVENTORY_ITEMS.map((item) => item.category))),
    [],
  );

  // REQ-003：列表、统计卡、导出三者共用同一 filteredItems，口径天然一致。
  const filteredItems = useMemo(
    () => filterInventory(INVENTORY_ITEMS, { keyword, category, status }),
    [keyword, category, status],
  );

  const restockCount = useMemo(
    () => filteredItems.filter((item) => {
      const s = getStockStatus(item);
      return s === "low" || s === "out";
    }).length,
    [filteredItems],
  );

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredItems.slice((safePage - 1) * pageSize, safePage * pageSize);

  const resetToFirstPage = () => setPage(1);

  return (
    <main className="min-h-screen bg-gray-50 p-6 text-gray-900">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">库存管理</h1>
        <a className="text-sm text-blue-600 hover:underline" href="#/">返回首页</a>
      </header>

      {/* 顶部统计卡区域（REQ-003：始终展示，数值=筛选结果中预警+缺货数） */}
      <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2" aria-label="库存统计">
        <div className="rounded-lg border border-orange-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">需补货（预警 + 缺货）</p>
          <p className="mt-1 text-3xl font-semibold text-orange-600" data-testid="restock-count">
            {restockCount}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">当前筛选 N 件</p>
          <p className="mt-1 text-3xl font-semibold text-gray-700">{filteredItems.length}</p>
        </div>
      </section>

      {/* 工具栏：关键字 + 分类 + 库存状态 + 导出（REQ-002 / REQ-004） */}
      <section className="mb-4 flex flex-wrap items-end gap-3">
        <label className="flex flex-col text-sm text-gray-600">
          关键字
          <input
            className="mt-1 w-56 rounded border border-gray-300 bg-white px-3 py-1.5"
            placeholder="SKU 或商品名称"
            value={keyword}
            onChange={(event) => { setKeyword(event.target.value); resetToFirstPage(); }}
          />
        </label>
        <label className="flex flex-col text-sm text-gray-600">
          分类
          <select
            className="mt-1 rounded border border-gray-300 bg-white px-3 py-1.5"
            value={category}
            onChange={(event) => { setCategory(event.target.value); resetToFirstPage(); }}
          >
            <option value="all">全部</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="flex flex-col text-sm text-gray-600">
          库存状态
          <select
            className="mt-1 rounded border border-gray-300 bg-white px-3 py-1.5"
            value={status}
            onChange={(event) => { setStatus(event.target.value as StockStatus | "all"); resetToFirstPage(); }}
          >
            <option value="all">全部</option>
            <option value="normal">正常</option>
            <option value="low">预警</option>
            <option value="out">缺货</option>
          </select>
        </label>
        <button
          type="button"
          className="rounded bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
          onClick={() => downloadInventoryCsv(filteredItems)}
        >
          导出 CSV
        </button>
      </section>

      {/* 表格（REQ-001：状态标签 + 整行背景色；仅当前页参与渲染） */}
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-100 text-left text-gray-600">
              <th className="px-3 py-2">SKU</th>
              <th className="px-3 py-2">商品名称</th>
              <th className="px-3 py-2">分类</th>
              <th className="px-3 py-2">仓库</th>
              <th className="px-3 py-2 text-right">库存</th>
              <th className="px-3 py-2 text-right">安全库存</th>
              <th className="px-3 py-2 text-right">单价</th>
              <th className="px-3 py-2 text-right">库存金额</th>
              <th className="px-3 py-2">库存状态</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.length === 0 ? (
              <tr>
                <td className="px-3 py-10 text-center text-gray-400" colSpan={9}>暂无匹配商品</td>
              </tr>
            ) : (
              pageItems.map((item) => <InventoryRow key={item.sku} item={item} />)
            )}
          </tbody>
        </table>
      </div>

      {/* 本地分页：任一筛选或每页条数变化重置到第 1 页 */}
      <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-600">
        <span>当前筛选 {filteredItems.length} 件</span>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1">
            每页
            <select
              className="rounded border border-gray-300 bg-white px-2 py-1"
              value={pageSize}
              onChange={(event) => { setPageSize(Number(event.target.value)); resetToFirstPage(); }}
            >
              {PAGE_SIZES.map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
            条
          </label>
          <button
            type="button"
            className="rounded border border-gray-300 bg-white px-3 py-1 disabled:opacity-40"
            disabled={safePage <= 1}
            onClick={() => setPage(safePage - 1)}
          >
            上一页
          </button>
          <span>{safePage} / {totalPages}</span>
          <button
            type="button"
            className="rounded border border-gray-300 bg-white px-3 py-1 disabled:opacity-40"
            disabled={safePage >= totalPages}
            onClick={() => setPage(safePage + 1)}
          >
            下一页
          </button>
        </div>
      </footer>
    </main>
  );
}
