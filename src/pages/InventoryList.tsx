/**
 * 库存列表页（DES-02 / DES-04）
 * 统计卡（需补货）+ 工具栏（关键字 / 分类 / 库存状态 / 导出 CSV）
 * + 表格（含库存状态列）+ 本地分页。
 * 展示 / 筛选 / 统计 / 导出全部复用 utils/inventory 的同一判定，组件内不重写判定。
 */

import { useMemo, useState } from "react";
import { inventoryItems, type InventoryItem } from "../data/inventory";
import { getStockStatus, STATUS_LABEL, formatCentsToYuan, type StockStatus } from "../utils/inventory";
import { buildInventoryCsv } from "../utils/inventoryCsv";

type StatusFilter = "全部" | StockStatus;

interface InventoryFilter {
  keyword: string;
  category: string;
  status: StatusFilter;
}

/** 三条件 AND，作用于全量数据而非当前页；任一条件清空时其余条件继续生效 */
function filterInventory(items: InventoryItem[], { keyword, category, status }: InventoryFilter): InventoryItem[] {
  const kw = keyword.trim().toLowerCase();
  return items.filter((item) => {
    if (kw && !item.sku.toLowerCase().includes(kw) && !item.name.toLowerCase().includes(kw)) return false;
    if (category && item.category !== category) return false;
    if (status !== "全部" && getStockStatus(item.stock, item.safetyStock) !== status) return false;
    return true;
  });
}

const PAGE_SIZES = [10, 20, 50];
const categories = Array.from(new Set(inventoryItems.map((item) => item.category)));
const statusOptions: StatusFilter[] = ["全部", "normal", "warning", "out_of_stock"];

/** 状态标签与整行背景样式（DES-02 最小约定） */
const statusLabelClass: Record<StockStatus, string> = {
  out_of_stock: "bg-red-100 text-red-700",
  warning: "bg-orange-100 text-orange-700",
  normal: "bg-gray-100 text-gray-600",
};
const statusRowClass: Record<StockStatus, string> = {
  out_of_stock: "bg-red-50",
  warning: "bg-orange-50",
  normal: "",
};

export default function InventoryList() {
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState<StatusFilter>("全部");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filtered = useMemo(
    () => filterInventory(inventoryItems, { keyword, category, status }),
    [keyword, category, status],
  );

  /** 需补货 = 当前筛选结果中预警 + 缺货之和（REQ-003），与列表过滤同一集合 */
  const needRestockCount = useMemo(
    () => filtered.filter((item) => getStockStatus(item.stock, item.safetyStock) !== "normal").length,
    [filtered],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleExport = () => {
    const { filename, content } = buildInventoryCsv(filtered);
    const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const resetPage = <T,>(value: T, apply: (value: T) => void) => {
    apply(value);
    setPage(1); // 筛选条件变化时回到第一页
  };

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold">库存列表</h1>
          <p className="mt-1 text-sm text-gray-500">库存状态判定、筛选、需补货统计与 CSV 导出</p>
        </header>

        {/* 统计卡区：需补货卡片始终渲染 */}
        <section aria-label="库存统计" className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <p className="text-sm text-gray-500">需补货</p>
            <p className="mt-1 text-3xl font-semibold text-red-600">{needRestockCount}</p>
            <p className="mt-1 text-xs text-gray-400">当前筛选结果中的预警 + 缺货商品数</p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <p className="text-sm text-gray-500">筛选结果总数</p>
            <p className="mt-1 text-3xl font-semibold">{filtered.length}</p>
            <p className="mt-1 text-xs text-gray-400">当前条件下的全部商品</p>
          </div>
        </section>

        {/* 工具栏 */}
        <section aria-label="筛选与操作" className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 bg-white p-4">
          <input
            type="search"
            value={keyword}
            onChange={(event) => resetPage(event.target.value, setKeyword)}
            placeholder="搜索 SKU 或商品名称"
            aria-label="关键字搜索"
            className="w-56 rounded-md border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-blue-500"
          />
          <select
            value={category}
            onChange={(event) => resetPage(event.target.value, setCategory)}
            aria-label="分类筛选"
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="">全部分类</option>
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          <select
            value={status}
            onChange={(event) => resetPage(event.target.value as StatusFilter, setStatus)}
            aria-label="库存状态筛选"
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-blue-500"
          >
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option === "全部" ? "全部" : STATUS_LABEL[option]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleExport}
            className="ml-auto rounded-md bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            导出 CSV
          </button>
        </section>

        {/* 表格 */}
        <section aria-label="库存明细" className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-xs uppercase text-gray-500">
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">商品名称</th>
                <th className="px-4 py-3">分类</th>
                <th className="px-4 py-3">仓库</th>
                <th className="px-4 py-3 text-right">库存</th>
                <th className="px-4 py-3 text-right">安全库存</th>
                <th className="px-4 py-3">库存状态</th>
                <th className="px-4 py-3 text-right">单价(元)</th>
                <th className="px-4 py-3 text-right">库存金额(元)</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-gray-400">暂无匹配商品</td>
                </tr>
              ) : (
                pageRows.map((item) => {
                  const itemStatus = getStockStatus(item.stock, item.safetyStock);
                  return (
                    <tr key={item.sku} className={`border-b border-gray-100 ${statusRowClass[itemStatus]}`}>
                      <td className="px-4 py-3 font-mono text-xs">{item.sku}</td>
                      <td className="px-4 py-3">{item.name}</td>
                      <td className="px-4 py-3">{item.category}</td>
                      <td className="px-4 py-3">{item.warehouse}</td>
                      <td className="px-4 py-3 text-right">{item.stock}</td>
                      <td className="px-4 py-3 text-right">{item.safetyStock}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${statusLabelClass[itemStatus]}`}>
                          {STATUS_LABEL[itemStatus]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">{formatCentsToYuan(item.unitPrice)}</td>
                      <td className="px-4 py-3 text-right">{formatCentsToYuan(item.stock * item.unitPrice)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </section>

        {/* 分页 */}
        <footer aria-label="分页" className="mt-4 flex flex-wrap items-center gap-3 text-sm text-gray-600">
          <label>
            每页
            <select
              value={pageSize}
              onChange={(event) => resetPage(Number(event.target.value), setPageSize)}
              aria-label="每页条数"
              className="ml-2 rounded-md border border-gray-300 px-2 py-1"
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
            条
          </label>
          <span>共 {filtered.length} 条 / 第 {currentPage} / {totalPages} 页</span>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={currentPage <= 1}
              className="rounded-md border border-gray-300 px-3 py-1 disabled:opacity-40"
            >
              上一页
            </button>
            <button
              type="button"
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              disabled={currentPage >= totalPages}
              className="rounded-md border border-gray-300 px-3 py-1 disabled:opacity-40"
            >
              下一页
            </button>
          </div>
        </footer>
      </div>
    </main>
  );
}
