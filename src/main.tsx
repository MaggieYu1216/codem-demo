import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import Home from "./App";
import InventoryList from "./pages/InventoryList";
import "../app/globals.css";

/** 最小 hash 路由：#/inventory 渲染库存列表页，其余渲染现有营销首页 */
function Root() {
  const [route, setRoute] = useState(() => window.location.hash);

  useEffect(() => {
    const onHashChange = () => setRoute(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return route === "#/inventory" ? <InventoryList /> : <Home />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
