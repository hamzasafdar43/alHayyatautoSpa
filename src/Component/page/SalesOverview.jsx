import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  FiBox,
  FiDollarSign,
  FiDroplet,
  FiPackage,
  FiScissors,
  FiTrendingDown,
  FiTrendingUp,
  FiTruck,
} from "react-icons/fi";
import React, { useEffect, useMemo, useState } from "react";
import {
  useGetAccessoriesBillByDateQuery,
  useGetAllAccessoriesItemsQuery,
  useGetAllBillsDetailingQuery,
  useGetAllBillsQuery,
  useGetAllOilShopProductsQuery,
  useGetAllSaleAccessoriesQuery,
  useGetCarWashBillByDateQuery,
  useGetDetailingBillByDateQuery,
  useGetExpensesByDateQuery,
  useGetFilteredOilSalesQuery,
  useGetoilShopBillByDateQuery,
} from "../../features/Api";

import { useNavigate } from "react-router-dom";

const pkr = (amount) => `PKR ${new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(Number(amount) || 0)}`;
const number = (value) => Number(value) || 0;

const pakistanDateKey = (date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(date);

const yesterdayKey = () => {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return pakistanDateKey(date);
};

const dateBefore = (daysAgo) => {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - daysAgo);
  return pakistanDateKey(date);
};

const samePakistanDay = (createdAt, dateKey) => {
  if (!createdAt) return false;
  return pakistanDateKey(new Date(createdAt)) === dateKey;
};

const getProductCost = (records, products) => {
  const list = Array.isArray(products) ? products : [];
  const byId = new Map(list.map((p) => [String(p._id || p.id), number(p.cost)]));
  const byName = new Map(list.map((p) => [String(p.productName || p.name).trim().toLowerCase(), number(p.cost)]));
  return (Array.isArray(records) ? records : []).reduce((total, item) => {
    const product = item?.productId || item?.product || item?.productDetails || {};
    const id = product?._id || product?.id || product;
    const name = product?.productName || product?.name || item?.productName || item?.name;
    const directCost = number(product?.cost || item?.cost || item?.purchaseCost || item?.costPrice);
    const inventoryCost = byId.get(String(id)) || byName.get(String(name || "").trim().toLowerCase()) || 0;
    return total + (directCost || inventoryCost) * (number(item?.quantitySold || item?.quantity) || 1);
  }, 0);
};

const sum = (records, field) => (Array.isArray(records) ? records : []).reduce((total, item) => total + number(item?.[field]), 0);

function Change({ today, yesterday }) {
  const change = yesterday ? ((today - yesterday) / yesterday) * 100 : today ? 100 : 0;
  const positive = change >= 0;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-bold ${positive ? "text-emerald-600" : "text-red-600"}`}>
      {positive ? <FiTrendingUp /> : <FiTrendingDown />}
      {Math.abs(change).toFixed(1)}% vs yesterday
    </span>
  );
}

function StatCard({ title, value, today, yesterday, icon: Icon, tone, onClick }) {
  const tones = { blue: "bg-blue-50 text-blue-600", green: "bg-emerald-50 text-emerald-600", violet: "bg-violet-50 text-violet-600", amber: "bg-amber-50 text-amber-600" };
  return (
    <button type="button" onClick={onClick} className="w-full rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <span className={`rounded-xl p-2.5 ${tones[tone]}`}><Icon /></span>
      </div>
      <p className="mt-4 text-2xl font-bold text-slate-900">{value}</p>
      <div className="mt-3"><Change today={today} yesterday={yesterday} /></div>
    </button>
  );
}

function ShopSparkCard({ title, amount, bills, icon: Icon, tone, data, onClick }) {
  const tones = {
    blue: { icon: "bg-blue-50 text-blue-600", line: "#2563eb" },
    violet: { icon: "bg-violet-50 text-violet-600", line: "#7c3aed" },
    amber: { icon: "bg-amber-50 text-amber-600", line: "#f59e0b" },
    cyan: { icon: "bg-cyan-50 text-cyan-600", line: "#0891b2" },
  };
  const style = tones[tone];
  return (
    <button type="button" onClick={onClick} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2"><span className={`grid h-8 w-8 place-items-center rounded-lg ${style.icon}`}><Icon /></span><p className="truncate text-sm font-bold text-slate-800">{title}</p></div>
        <span className="text-xs font-semibold text-slate-400">7d</span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div><p className="text-xl font-bold text-slate-900">{pkr(amount)}</p><p className="mt-1 text-xs text-slate-500">{bills} bills</p></div>
        <div className="h-16 w-28"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{ top: 4, right: 2, bottom: 0, left: 2 }}><defs><linearGradient id={`shop-${tone}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={style.line} stopOpacity={0.28}/><stop offset="95%" stopColor={style.line} stopOpacity={0}/></linearGradient></defs><XAxis dataKey="day" hide/><YAxis hide/><Area type="monotone" dataKey="amount" stroke={style.line} fill={`url(#shop-${tone})`} strokeWidth={2}/></AreaChart></ResponsiveContainer></div>
      </div>
    </button>
  );
}

function ChartTooltip({ active, payload, label, hasBills = true }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      <p className="font-bold text-slate-800">{label}</p>
      {payload.map((entry) => <p key={entry.dataKey} className="mt-1" style={{ color: entry.color }}>{entry.name}: {pkr(entry.value)}</p>)}
      {hasBills && <p className="mt-1 text-slate-500">Bills: {number(point?.bills)}</p>}
    </div>
  );
}

function SalesOverview() {
  const navigate = useNavigate();
  const todayKey = pakistanDateKey();
  const yesterday = yesterdayKey();
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [secondsAgo, setSecondsAgo] = useState(0);

  const { data: todayWash = [], isLoading: washLoading } = useGetAllBillsQuery("day", { pollingInterval: 12000 });
  const { data: yesterdayWash = [] } = useGetCarWashBillByDateQuery(yesterday);
  const { data: todayDetailing = [], isLoading: detailingLoading } = useGetAllBillsDetailingQuery("day", { pollingInterval: 12000 });
  const { data: yesterdayDetailing = [] } = useGetDetailingBillByDateQuery(yesterday);
  const { data: todayOil = [], isLoading: oilLoading } = useGetFilteredOilSalesQuery("day", { pollingInterval: 12000 });
  const { data: yesterdayOil = [] } = useGetoilShopBillByDateQuery(yesterday);
  const { data: todayAccessories = [], isLoading: accessoriesLoading } = useGetAllSaleAccessoriesQuery("day", { pollingInterval: 12000 });
  const { data: yesterdayAccessories = [] } = useGetAccessoriesBillByDateQuery(yesterday);
  const { data: weeklyWash = [] } = useGetAllBillsQuery("month", { pollingInterval: 12000 });
  const { data: weeklyDetailing = [] } = useGetAllBillsDetailingQuery("month", { pollingInterval: 12000 });
  const { data: weeklyOil = [] } = useGetFilteredOilSalesQuery("month", { pollingInterval: 12000 });
  const { data: weeklyAccessories = [] } = useGetAllSaleAccessoriesQuery("month", { pollingInterval: 12000 });
  const { data: oilProducts = [] } = useGetAllOilShopProductsQuery(undefined, { pollingInterval: 12000 });
  const { data: accessoryProducts = [] } = useGetAllAccessoriesItemsQuery(undefined, { pollingInterval: 12000 });
  const { data: todayExpenses = [] } = useGetExpensesByDateQuery(todayKey);
  const { data: yesterdayExpenses = [] } = useGetExpensesByDateQuery(yesterday);

  const todayWashFiltered = useMemo(() => (Array.isArray(todayWash) ? todayWash : []).filter((item) => samePakistanDay(item.createdAt, todayKey)), [todayWash, todayKey]);
  const todayDetailingFiltered = useMemo(() => (Array.isArray(todayDetailing) ? todayDetailing : []).filter((item) => samePakistanDay(item.createdAt, todayKey)), [todayDetailing, todayKey]);
  const todayOilFiltered = useMemo(() => (Array.isArray(todayOil) ? todayOil : []).filter((item) => samePakistanDay(item.createdAt, todayKey)), [todayOil, todayKey]);
  const todayAccessoryFiltered = useMemo(() => (Array.isArray(todayAccessories) ? todayAccessories : []).filter((item) => samePakistanDay(item.createdAt, todayKey)), [todayAccessories, todayKey]);

  const report = useMemo(() => {
    const salesWash = sum(todayWashFiltered, "bill");
    const salesDetailing = sum(todayDetailingFiltered, "detailingBill");
    const salesOil = sum(todayOilFiltered, "sellingPrice");
    const salesAccessories = sum(todayAccessoryFiltered, "sellingPrice");
    const todaySales = salesWash + salesDetailing + salesOil + salesAccessories;

    const commissions = sum(todayWashFiltered, "commission") + sum(todayDetailingFiltered, "commission");
    const stockCost = getProductCost(todayOilFiltered, oilProducts) + getProductCost(todayAccessoryFiltered, accessoryProducts);
    const expenses = sum(todayExpenses, "amount");

    const yWash = sum(yesterdayWash, "bill");
    const yDetail = sum(yesterdayDetailing, "detailingBill");
    const yOil = sum(yesterdayOil, "sellingPrice");
    const yAccessories = sum(yesterdayAccessories, "sellingPrice");
    const yesterdaySales = yWash + yDetail + yOil + yAccessories;
    const yesterdayProfit = yesterdaySales
      - sum(yesterdayWash, "commission") - sum(yesterdayDetailing, "commission")
      - getProductCost(yesterdayOil, oilProducts) - getProductCost(yesterdayAccessories, accessoryProducts)
      - sum(yesterdayExpenses, "amount");

    return {
      todaySales,
      todayProfit: todaySales - commissions - stockCost - expenses,
      yesterdaySales,
      yesterdayProfit,
      departments: [
        { name: "Car Wash", amount: salesWash, color: "#2563eb" },
        { name: "Detailing", amount: salesDetailing, color: "#7c3aed" },
        { name: "Oil Shop", amount: salesOil, color: "#f59e0b" },
        { name: "Accessories", amount: salesAccessories, color: "#0891b2" },
      ],
      yesterdayWash: sum(yesterdayWash, "bill") + sum(yesterdayDetailing, "detailingBill") + yOil + yAccessories,
    };
  }, [todayWashFiltered, todayDetailingFiltered, todayOilFiltered, todayAccessoryFiltered, todayExpenses, oilProducts, accessoryProducts, yesterdayWash, yesterdayDetailing, yesterdayOil, yesterdayAccessories, yesterdayExpenses]);

  const hourlyData = useMemo(() => {
    const sources = [
      ...todayWashFiltered.map((x) => ({ amount: number(x.bill), createdAt: x.createdAt })),
      ...todayDetailingFiltered.map((x) => ({ amount: number(x.detailingBill), createdAt: x.createdAt })),
      ...todayOilFiltered.map((x) => ({ amount: number(x.sellingPrice), createdAt: x.createdAt })),
      ...todayAccessoryFiltered.map((x) => ({ amount: number(x.sellingPrice), createdAt: x.createdAt })),
    ];
    const yesterdaySources = [
      ...yesterdayWash.map((x) => ({ amount: number(x.bill), createdAt: x.createdAt })),
      ...yesterdayDetailing.map((x) => ({ amount: number(x.detailingBill), createdAt: x.createdAt })),
      ...yesterdayOil.map((x) => ({ amount: number(x.sellingPrice), createdAt: x.createdAt })),
      ...yesterdayAccessories.map((x) => ({ amount: number(x.sellingPrice), createdAt: x.createdAt })),
    ];

    return Array.from({ length: 15 }, (_, index) => {
      const hour = index + 8;
      const todayInHour = sources.filter((item) => item.createdAt && new Date(item.createdAt).getHours() === hour);
      const yesterdayInHour = yesterdaySources.filter((item) => item.createdAt && new Date(item.createdAt).getHours() === hour);
      return {
        hour: `${hour > 12 ? hour - 12 : hour}${hour >= 12 ? " PM" : " AM"}`,
        today: todayInHour.reduce((n, item) => n + item.amount, 0),
        yesterday: yesterdayInHour.reduce((n, item) => n + item.amount, 0),
        bills: todayInHour.length,
      };
    });
  }, [todayWashFiltered, todayDetailingFiltered, todayOilFiltered, todayAccessoryFiltered, yesterdayWash, yesterdayDetailing, yesterdayOil, yesterdayAccessories]);

  const weeklyData = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const key = dateBefore(6 - index);
      const wash = (Array.isArray(weeklyWash) ? weeklyWash : []).filter((x) => samePakistanDay(x.createdAt, key));
      const detail = (Array.isArray(weeklyDetailing) ? weeklyDetailing : []).filter((x) => samePakistanDay(x.createdAt, key));
      const oil = (Array.isArray(weeklyOil) ? weeklyOil : []).filter((x) => samePakistanDay(x.createdAt, key));
      const accessories = (Array.isArray(weeklyAccessories) ? weeklyAccessories : []).filter((x) => samePakistanDay(x.createdAt, key));
      const sales = sum(wash, "bill") + sum(detail, "detailingBill") + sum(oil, "sellingPrice") + sum(accessories, "sellingPrice");
      const profit = sales - sum(wash, "commission") - sum(detail, "commission") - getProductCost(oil, oilProducts) - getProductCost(accessories, accessoryProducts);
      return { day: new Date(`${key}T12:00:00`).toLocaleDateString("en-PK", { weekday: "short" }), sales, profit };
    });
  }, [weeklyWash, weeklyDetailing, weeklyOil, weeklyAccessories, oilProducts, accessoryProducts]);

  const departmentTrends = useMemo(() => {
    const makeTrend = (records, amountField) => Array.from({ length: 7 }, (_, index) => {
      const key = dateBefore(6 - index);
      const matches = (Array.isArray(records) ? records : []).filter((item) => samePakistanDay(item.createdAt, key));
      return {
        day: new Date(`${key}T12:00:00`).toLocaleDateString("en-PK", { weekday: "short" }),
        amount: sum(matches, amountField),
      };
    });
    return {
      carWash: makeTrend(weeklyWash, "bill"),
      detailing: makeTrend(weeklyDetailing, "detailingBill"),
      oil: makeTrend(weeklyOil, "sellingPrice"),
      accessories: makeTrend(weeklyAccessories, "sellingPrice"),
    };
  }, [weeklyWash, weeklyDetailing, weeklyOil, weeklyAccessories]);

  const oilProductList = Array.isArray(oilProducts) ? oilProducts : [];
  const accessoryProductList = Array.isArray(accessoryProducts) ? accessoryProducts : [];
  const lowStockCount = oilProductList.filter((p) => number(p.quantity) < 2).length + accessoryProductList.filter((p) => number(p.quantity) < 2).length;

  const recentBills = useMemo(() => {
    const entries = [
      ...todayWashFiltered.map((b) => ({ id: b._id, time: b.createdAt, customer: b.carName || "Walk-in customer", department: "Car Wash", amount: number(b.bill) })),
      ...todayDetailingFiltered.map((b) => ({ id: b._id, time: b.createdAt, customer: b.carNameDetailing || "Walk-in customer", department: "Detailing", amount: number(b.detailingBill) })),
      ...todayOilFiltered.map((b) => ({ id: b._id, time: b.createdAt, customer: b.customerName || b.phoneNumber || "Oil Shop customer", department: "Oil Shop", amount: number(b.sellingPrice) })),
      ...todayAccessoryFiltered.map((b) => ({ id: b._id, time: b.createdAt, customer: b.customerName || b.phoneNumber || "Accessories customer", department: "Accessories", amount: number(b.sellingPrice) })),
    ];
    return entries.filter((b) => b.time).sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 5);
  }, [todayWashFiltered, todayDetailingFiltered, todayOilFiltered, todayAccessoryFiltered]);

  const loading = washLoading || detailingLoading || oilLoading || accessoriesLoading;
  const noSales = report.todaySales === 0;

  useEffect(() => {
    const secondsInterval = window.setInterval(() => {
      setSecondsAgo(Math.floor((Date.now() - lastUpdated.getTime()) / 1000));
    }, 1000);
    return () => window.clearInterval(secondsInterval);
  }, [lastUpdated]);

  useEffect(() => {
    const refreshBadgeInterval = window.setInterval(() => {
      setLastUpdated(new Date());
    }, 12000);
    return () => window.clearInterval(refreshBadgeInterval);
  }, []);

  if (loading) return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl animate-pulse space-y-5">
        <div className="h-24 rounded-2xl bg-slate-200" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[1,2,3,4].map((n) => <div key={n} className="h-36 rounded-2xl bg-slate-200" />)}</div>
        <div className="h-96 rounded-2xl bg-slate-200" />
      </div>
    </main>
  );

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <section className="mx-auto max-w-7xl space-y-5">
        <header className="rounded-2xl bg-gradient-to-r from-slate-900 to-slate-700 px-6 py-6 text-white shadow-lg sm:flex sm:items-center sm:justify-between">
          <div><p className="text-sm font-medium text-slate-300">Live business performance</p><h1 className="mt-1 text-2xl font-bold">Sales overview</h1></div>
          <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-3 py-1.5 text-xs font-bold text-emerald-300 sm:mt-0"><span className="h-2 w-2 rounded-full bg-emerald-400" />Live • updated {secondsAgo}s ago</span>
        </header>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Today's total sales" value={pkr(report.todaySales)} today={report.todaySales} yesterday={report.yesterdaySales} icon={FiDollarSign} tone="blue" />
          <StatCard title="Today's profit" value={pkr(report.todayProfit)} today={report.todayProfit} yesterday={report.yesterdayProfit} icon={FiTrendingUp} tone="green" />
          <StatCard title="Cars washed today" value={String(todayWashFiltered.length)} today={todayWashFiltered.length} yesterday={yesterdayWash.length} icon={FiTruck} tone="violet" />
          <StatCard title="Low-stock items" value={String(lowStockCount)} today={lowStockCount} yesterday={lowStockCount} icon={FiPackage} tone="amber" onClick={() => navigate("/dashbord/oil-shop")} />
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between"><div><h2 className="font-bold text-slate-800">Today's sales — live</h2><p className="mt-1 text-sm text-slate-500">Hourly sales compared with yesterday</p></div></div>
          {noSales ? <div className="grid h-72 place-items-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-center"><div><FiDollarSign className="mx-auto text-3xl text-slate-300" /><p className="mt-3 font-semibold text-slate-700">No sales yet today</p><p className="mt-1 text-sm text-slate-500">The graph will fill as bills are created.</p></div></div> : <div className="h-72"><ResponsiveContainer width="100%" height="100%"><AreaChart data={hourlyData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}><defs><linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#2563eb" stopOpacity={0.24}/><stop offset="95%" stopColor="#2563eb" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0"/><XAxis dataKey="hour" tick={{ fill: "#64748b", fontSize: 11 }} interval={1}/><YAxis tickFormatter={(v) => `${v / 1000}k`} tick={{ fill: "#64748b", fontSize: 11 }}/><Tooltip content={<ChartTooltip />}/><Area type="monotone" dataKey="today" name="Today" stroke="#2563eb" fill="url(#salesFill)" strokeWidth={3}/><Line type="monotone" dataKey="yesterday" name="Yesterday" stroke="#94a3b8" strokeDasharray="5 5" strokeWidth={2} dot={false}/></AreaChart></ResponsiveContainer></div>}
        </section>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ShopSparkCard title="Car Wash" amount={report.departments[0].amount} bills={todayWashFiltered.length} icon={FiTruck} tone="blue" data={departmentTrends.carWash} onClick={() => navigate("/dashbord/car-wash-record")}/>
          <ShopSparkCard title="Detailing" amount={report.departments[1].amount} bills={todayDetailingFiltered.length} icon={FiScissors} tone="violet" data={departmentTrends.detailing} onClick={() => navigate("/dashbord/detailing-records")}/>
          <ShopSparkCard title="Oil Shop" amount={report.departments[2].amount} bills={todayOilFiltered.length} icon={FiDroplet} tone="amber" data={departmentTrends.oil} onClick={() => navigate("/dashbord/oil-shop")}/>
          <ShopSparkCard title="Accessories" amount={report.departments[3].amount} bills={todayAccessoryFiltered.length} icon={FiBox} tone="cyan" data={departmentTrends.accessories} onClick={() => navigate("/dashbord/accessories-shop")}/>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="font-bold text-slate-800">Sales distribution</h2><p className="mt-1 text-sm text-slate-500">Today's revenue by department</p>
            <div className="mt-4 grid items-center sm:grid-cols-[220px_1fr]">
              <div className="relative h-56"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={report.departments} dataKey="amount" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={2} stroke="white" strokeWidth={3}>{report.departments.map((entry) => <Cell key={entry.name} fill={entry.color}/>)}</Pie><Tooltip formatter={(value) => pkr(value)}/></PieChart></ResponsiveContainer><div className="pointer-events-none absolute inset-0 grid place-items-center text-center"><div><p className="text-xs text-slate-400">Total</p><p className="text-lg font-bold text-slate-900">{pkr(report.todaySales)}</p></div></div></div>
              <div className="mt-3 space-y-3 sm:mt-0">{report.departments.map((department) => { const share = report.todaySales ? (department.amount / report.todaySales) * 100 : 0; return <div key={department.name} className="flex items-center justify-between gap-3 text-sm"><span className="flex items-center gap-2 font-medium text-slate-700"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: department.color }}/>{department.name}</span><span className="text-right"><strong>{share.toFixed(1)}%</strong><span className="ml-2 text-slate-500">{pkr(department.amount)}</span></span></div>; })}</div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="font-bold text-slate-800">Last 7 days</h2><p className="mt-1 text-sm text-slate-500">Sales and profit</p>
            <div className="mt-5 h-72"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={weeklyData}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="day" tick={{ fontSize: 11 }}/><YAxis tickFormatter={(v) => `${v / 1000}k`} tick={{ fontSize: 11 }}/><Tooltip formatter={(v) => pkr(v)}/><Bar dataKey="sales" name="Sales" fill="#93c5fd" radius={[6,6,0,0]}/><Line dataKey="profit" name="Profit" stroke="#059669" strokeWidth={3} dot={{ r: 3 }}/></ComposedChart></ResponsiveContainer></div>
          </section>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-5"><h2 className="font-bold text-slate-800">Recent bills</h2><p className="mt-1 text-sm text-slate-500">Latest 5 transactions today</p></div>
          {recentBills.length ? <div className="divide-y divide-slate-100">{recentBills.map((bill, index) => <div key={`${bill.id}-${index}`} className="flex items-center gap-3 px-5 py-4"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600">{bill.department === "Oil Shop" ? <FiDroplet/> : bill.department === "Accessories" ? <FiBox/> : <FiTruck/>}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-800">{bill.customer}</p><p className="mt-0.5 text-xs text-slate-500">{bill.department} • {new Date(bill.time).toLocaleTimeString("en-PK", { hour: "2-digit", minute: "2-digit" })}</p></div><p className="shrink-0 font-bold text-slate-800">{pkr(bill.amount)}</p></div>)}</div> : <p className="px-5 py-10 text-center text-sm text-slate-500">No bills yet today.</p>}
        </section>
      </section>
    </main>
  );
}

export default SalesOverview;
