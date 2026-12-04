import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { BsCashCoin } from "react-icons/bs";
import CommissionDetailingMaster from "../detailingStudio/Commission.jsx";
import DetailingStudioMonthlyRcord from "./DetailingStudioMonthlyRcord.jsx";
import DetailingStudioTodayRecord from "./DetailingStudioTodayRecord.jsx";
import { FcSalesPerformance } from "react-icons/fc";
import { GiProfit } from "react-icons/gi";
import { HiUsers } from "react-icons/hi";
import { fetchUsers } from "../../../features/createSlice";
import { useGetAllBillsDetailingQuery } from "../../../features/Api";

function DetailingRecords() {
  //🟨 UI State
  const [activeRecord, setActiveRecord] = useState("all-carwash-bill");
  const [filterType, setFilterType] = useState("month");

  //🟨 Data State
  const [monthlyBills, setMonthlyBills] = useState([]);
  const [todayBills, setTodayBills] = useState([]);
  const [todayBillTotal, setTodayBillTotal] = useState(0);
  const [todayCommissionTotal, setTodayCommissionTotal] = useState(0);

  const dispatch = useDispatch();
  const { users } = useSelector((state) => state.user);

  //🟨 Fetch all detailing bills (monthly and daily)
  const { data: monthlyData = [] } = useGetAllBillsDetailingQuery("month");
  const { data: todayData = [] } = useGetAllBillsDetailingQuery("day");

  //🟨 Fetch users on mount
  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  //🟨 Update monthly bills when data changes
  useEffect(() => {
    setMonthlyBills(monthlyData);
  }, [monthlyData]);

  //🟨 Update today's bills and calculate totals
  useEffect(() => {
    const validTodayBills = todayData.filter(
      (b) => !isNaN(parseFloat(b.detailingBill))
    );

    setTodayBills(validTodayBills);

    //🟨 Calculate daily totals
    const totalBill = validTodayBills.reduce(
      (sum, b) => sum + parseFloat(b.detailingBill),
      0
    );
    const totalCommission = validTodayBills.reduce(
      (sum, b) => sum + parseFloat(b.commission || 0),
      0
    );

    setTodayBillTotal(totalBill);
    setTodayCommissionTotal(totalCommission);
  }, [todayData]);

  //🟨 Calculate monthly total
  const monthlyBillTotal = monthlyBills
    .filter((b) => !isNaN(parseFloat(b.detailingBill)))
    .reduce((sum, b) => sum + parseFloat(b.detailingBill), 0);

  //🟨 Dashboard summary cards
  const carWashSaleDetails = [
    {
      icon: <FcSalesPerformance size={50} />,
      heading: "Monthly Bill",
      value: `PKR ${monthlyBillTotal}`,
      onClick: () => {
        setActiveRecord("all-carwash-bill");
        setFilterType("month");
      },
    },
    {
      icon: <BsCashCoin size={50} />,
      heading: "Today's Bill",
      value: `PKR ${todayBillTotal}`,
      onClick: () => {
        setActiveRecord("today-total-bill");
        setFilterType("day");
      },
    },
   
    {
      icon: <GiProfit size={50} />,
      heading: "Today's Commissions",
      value: `PKR ${todayCommissionTotal}`,
      onClick: () => setActiveRecord("total-commission"),
    },
  ];

  //🟨 Handle which record component to render
  const renderActiveRecord = () => {
    switch (activeRecord) {
      case "all-carwash-bill":
        return <DetailingStudioMonthlyRcord allCarWashBills={monthlyBills} />;
      case "today-total-bill":
        return <DetailingStudioTodayRecord filteredBills={todayBills} />;
      case "total-user":
        return <AllUsers />;
      case "total-commission":
        return <CommissionDetailingMaster allBills={todayBills} />;
      default:
        return null;
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-14 pt-6 sm:px-6 lg:px-8"><div className="mx-auto max-w-7xl">
      {/* ===== Header ===== */}
      <div className="mb-6 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-700 px-6 py-7 text-white shadow-lg sm:flex sm:items-center sm:justify-between"><div><p className="text-sm font-medium text-slate-300">Studio operations</p><h1 className="mt-1 text-2xl font-bold">Detailing studio records</h1><p className="mt-2 text-sm text-slate-300">Track premium services, specialist payouts and daily activity.</p></div>
        <div className="mt-5 rounded-xl bg-white/10 p-1 sm:mt-0 sm:block sm:w-72">
          <input
            type="text"
            placeholder="Search records"
            className="w-full bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-slate-300"
          />
        </div>
      </div>

      {/* ===== Summary Cards ===== */}
      <div><div className="grid gap-4 md:grid-cols-3">
          {carWashSaleDetails.map((sale, idx) => (
            <button type="button"
              key={idx}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
              onClick={sale.onClick}
            >
              <div className="rounded-xl bg-slate-50 p-3">{sale.icon}</div><div><div className="text-sm font-medium text-slate-500">{sale.heading}</div><div className="mt-1 text-2xl font-bold text-slate-800">{sale.value}</div></div>
            </button>
          ))}
        </div>
      </div>

      {/* ===== Record Details Section ===== */}
      <div className="mt-6">
        {renderActiveRecord()}
      </div>
    </div></main>
  );
}

export default DetailingRecords;
