import {
  FiActivity,
  FiBarChart2,
  FiBox,
  FiChevronDown,
  FiChevronRight,
  FiDroplet,
  FiGrid,
  FiLayers,
  FiLogOut,
  FiMenu,
  FiPackage,
  FiPieChart,
  FiShoppingBag,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { logout } from "../../features/createSlice";

const navigation = [
  { name: "Analytics", url: "/dashbord/analytics", icon: FiPieChart },
  { name: "Billing desk", url: "/dashbord/home", icon: FiGrid },
  { name: "Car wash records", url: "/dashbord/car-wash-record", icon: FiActivity },
  { name: "Detailing studio", url: "/dashbord/detailing-records", icon: FiLayers },
  {
    name: "Inventory",
    icon: FiPackage,
    children: [
      { name: "Oil shop stock", url: "/dashbord/oil-shop", icon: FiDroplet },
      { name: "Accessories stock", url: "/dashbord/accessories-shop", icon: FiBox },
    ],
  },
  {
    name: "Sales",
    icon: FiShoppingBag,
    children: [
      { name: "Accessories sales", url: "/dashbord/accessories-shop-record", icon: FiShoppingBag },
      { name: "Oil shop sales", url: "/dashbord/sale-product", icon: FiDroplet },
    ],
  },
  { name: "Expenses", url: "/dashbord/expense", icon: FiBarChart2 },
  { name: "Employees", url: "/dashbord/employee", icon: FiUsers },
  {
    name: "Reports",
    icon: FiBarChart2,
    children: [
      { name: "Daily report", url: "/dashbord/daily-sales", icon: FiActivity },
      { name: "Monthly report", url: "/dashbord/monthly-sales", icon: FiBarChart2 },
    ],
  },
];

function LayOut() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const user = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const userName = user?.user?.name || user?.name || "Admin";

  useEffect(() => {
    const parent = navigation.find((item) =>
      item.children?.some((child) => child.url === location.pathname),
    );
    if (parent) setActiveDropdown(parent.name);
  }, [location.pathname]);

  const closeSidebar = () => setIsSidebarOpen(false);
  const handleLogout = () => {
    dispatch(logout());
    localStorage.clear();
    navigate("/");
  };

  const renderNavigation = () => navigation.map((item) => {
    const Icon = item.icon;
    if (!item.children) {
      return (
        <NavLink
          key={item.name}
          to={item.url}
          onClick={closeSidebar}
          className={({ isActive }) => `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
            isActive
              ? "bg-blue-600 text-white shadow-sm"
              : "text-slate-300 hover:bg-slate-800 hover:text-white"
          }`}
        >
          <Icon className="shrink-0 text-lg" />
          <span>{item.name}</span>
        </NavLink>
      );
    }

    const isExpanded = activeDropdown === item.name;
    return (
      <div key={item.name}>
        <button
          type="button"
          onClick={() => setActiveDropdown(isExpanded ? null : item.name)}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
            isExpanded ? "bg-slate-800 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white"
          }`}
        >
          <Icon className="shrink-0 text-lg" />
          <span className="flex-1 text-left">{item.name}</span>
          {isExpanded ? <FiChevronDown /> : <FiChevronRight />}
        </button>
        {isExpanded && (
          <div className="ml-5 mt-1 space-y-1 border-l border-slate-700 pl-3">
            {item.children.map((child) => {
              const ChildIcon = child.icon;
              return (
                <NavLink
                  key={child.name}
                  to={child.url}
                  onClick={closeSidebar}
                  className={({ isActive }) => `flex items-center gap-2 rounded-md px-3 py-2 text-sm transition ${
                    isActive ? "bg-blue-600/15 font-semibold text-blue-300" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <ChildIcon className="text-base" />
                  {child.name}
                </NavLink>
              );
            })}
          </div>
        )}
      </div>
    );
  });

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100">
      {isSidebarOpen && <button type="button" aria-label="Close navigation" onClick={closeSidebar} className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden" />}

      <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-800 bg-slate-950 shadow-2xl transition-transform duration-300 lg:static lg:translate-x-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[73px] items-center justify-between border-b border-slate-800 px-5">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-blue-600 text-lg font-bold text-white shadow-lg shadow-blue-900/40">AH</div>
            <div><p className="text-sm font-bold tracking-wide text-white">AL HAYAT</p><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-400">Inventory system</p></div>
          </div>
          <button type="button" onClick={closeSidebar} className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"><FiX size={20} /></button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Workspace</p>
          <div className="space-y-1">{renderNavigation()}</div>
        </nav>

        <div className="border-t border-slate-800 p-3">
          <div className="mb-2 flex items-center gap-3 rounded-lg px-3 py-2"><div className="grid h-8 w-8 place-items-center rounded-full bg-slate-800 text-xs font-bold text-blue-300">{userName.slice(0, 1).toUpperCase()}</div><div className="min-w-0"><p className="truncate text-sm font-semibold text-white">{userName}</p><p className="text-xs text-slate-500">System administrator</p></div></div>
          <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-300"><FiLogOut /> Sign out</button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-[73px] shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3"><button type="button" onClick={() => setIsSidebarOpen(true)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"><FiMenu size={20} /></button><div><p className="text-sm font-bold text-slate-800">Operations dashboard</p><p className="hidden text-xs text-slate-500 sm:block">Manage billing, stock, sales and reporting</p></div></div>
          <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"><span className="h-2 w-2 rounded-full bg-emerald-500" />System online</div>
        </header>
        <main className="min-w-0 flex-1 overflow-y-auto"><Outlet /></main>
      </div>
    </div>
  );
}

export default LayOut;
