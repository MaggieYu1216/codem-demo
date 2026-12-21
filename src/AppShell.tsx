import { useEffect, useState } from "react";
import Home from "./App";
import InventoryPage from "./pages/InventoryPage";

// DES-4 应用壳：hash 路由（不引入 react-router，规避 GH Pages 404 兜底问题）。
// #/inventory 渲染库存列表页，其余一律渲染现有首页（保持预置 BUG 演示完全不变）。
export default function AppShell() {
  const [hash, setHash] = useState<string>(() => window.location.hash);

  useEffect(() => {
    const handleHashChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  if (hash.replace(/^#\/?/, "").split("?")[0] === "inventory") {
    return <InventoryPage />;
  }
  return <Home />;
}
