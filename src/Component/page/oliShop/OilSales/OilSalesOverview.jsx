import React, { useEffect, useState } from "react";

import { BsCashCoin } from "react-icons/bs";
import { FcSalesPerformance } from "react-icons/fc";
import { GiProfit } from "react-icons/gi";
import { HiUsers } from "react-icons/hi";
import OilMonthlySales from "./OilMonthlySales";
import OilTodaySales from "./OilTodaySales";
import { useGetFilteredOilSalesQuery } from "../../../../features/Api";

function OilSalesOverview() {
  // 🟨 Local State
  const [activeView, setActiveView] = useState("monthly");
  const [monthlySales, setMonthlySales] = useState([]);
  const [dailySales, setDailySales] = useState([]);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [dailyTotal, setDailyTotal] = useState(0);
  const [monthlyProfit, setMonthlyProfit] = useState(0);
  const [todayProfit, setTodayProfit] = useState(0);
  
  // 🟨 Fetch data using RTK Query
  const { data: monthlySalesData = [] } = useGetFilteredOilSalesQuery("month");
  const { data: dailySalesData = [] } = useGetFilteredOilSalesQuery("day");

  // 🟩 Monthly Sales Effect
  useEffect(() => {
    if (!monthlySalesData.length) return;

    setMonthlySales(monthlySalesData);

    // Calculate totals
    const totalSales = monthlySalesData.reduce(
      (sum, s) => sum + (parseFloat(s.sellingPrice) || 0),
      0
    );

    const totalCost = monthlySalesData.reduce(
      (sum, s) => sum + (parseFloat(s.productId?.cost) || 0) * (parseFloat(s.quantitySold) || 1),
      0
    );

    setMonthlyTotal(totalSales);
    setMonthlyProfit(totalSales - totalCost);
  }, [monthlySalesData]);

  // 🟦 Daily Sales Effect
  useEffect(() => {
    if (!dailySalesData.length) return;

    const validSales = dailySalesData.filter(
      (s) => !isNaN(parseFloat(s.sellingPrice))
    );

    setDailySales(validSales);

    const total = validSales.reduce(
      (sum, s) => sum + parseFloat(s.sellingPrice),
      0
    );
    
    const todayTotalSales = dailySalesData.reduce(
      (sum, s) => sum + (parseFloat(s.sellingPrice) || 0),
      0
    );

    const todaySaleCost = dailySalesData.reduce(
      (sum, s) => sum + (parseFloat(s.productId?.cost) || 0) * (parseFloat(s.quantitySold) || 1),
      0
    );

    setTodayProfit(todayTotalSales-todaySaleCost)
    setDailyTotal(total);
  }, [dailySalesData]);

  // 🟧 Summary Cards
  const summaryCards = [
    {
      key: "monthly",
      icon: <FcSalesPerformance size={50} />,
      title: "Monthly Sales",
      value: `PKR ${monthlyTotal.toLocaleString()}`,
    },
    {
      key: "today",
      icon: <BsCashCoin size={50} />,
      title: "Today Sales",
      value: `PKR ${dailyTotal.toLocaleString()}`,
    },
    
  ];

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-14 pt-6 sm:px-6 lg:px-8"><div className="mx-auto max-w-7xl">
      {/* Header */}
      <header className="mb-6 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-700 px-6 py-7 text-white shadow-lg sm:flex sm:items-center sm:justify-between"><div><p className="text-sm font-medium text-slate-300">Sales & inventory</p><h1 className="mt-1 text-2xl font-bold">Oil shop sales</h1><p className="mt-2 text-sm text-slate-300">Track daily sales, monthly revenue and product margin.</p></div><div className="mt-5 rounded-xl bg-white/10 p-1 sm:mt-0 sm:block sm:w-72">
          <input
            type="text"
            placeholder="Search sales"
            className="w-full bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-slate-300"
          />
        </div>
      </header>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2">
          {summaryCards.map((card) => (
            <button type="button"
              key={card.key}
              className={`flex items-center gap-4 rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                activeView === card.key ? "border-blue-500 ring-2 ring-blue-100" : "border-slate-200"
              }`}
              onClick={() => setActiveView(card.key)}
            >
              <div className="rounded-xl bg-slate-50 p-3">{card.icon}</div><div><div className="text-sm font-medium text-slate-500">{card.title}</div><div className="mt-1 text-2xl font-bold text-slate-800">{card.value}</div><div className="mt-1 text-xs font-semibold text-emerald-600">Profit: PKR {(card.key === "monthly" ? monthlyProfit : todayProfit).toLocaleString()}</div></div>
            </button>
          ))}
        </div>

      {/* Active Record Section */}
      <div className="mt-6">
        {activeView === "monthly" ? (
          <OilMonthlySales monthlySales={monthlySales} />
        ) : activeView === "today" ? (
          <OilTodaySales dailySales={dailySales} />
        ) : null
        }
      </div>
    </div></main>
  );
}

export default OilSalesOverview;
