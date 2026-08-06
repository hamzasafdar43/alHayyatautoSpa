
import React from "react";
import CustomTable from "../../common/CustomTable";

function TodayCarWashBill({ filteredBills }) {
  
  // 🟨 Table Configuration
  const columns = ["Sr_No", "Time", "CarName", "CarWasher", "Commission", "Bill"];

  const rows = filteredBills.map((record, index) => ({
    Sr_No: index + 1,
    Time: new Date(record.createdAt).toLocaleTimeString(),
    CarName: record.carName,
    CarWasher: record.carWasher,
    Commission: record.commission,
    Bill: record.bill,
  }));

  
  return (
    <section className="w-full">
      <div className="mb-5 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-blue-600">Today</p><h1 className="text-xl font-bold text-slate-800">Today’s wash bills</h1><p className="text-sm text-slate-500">Every vehicle billed during the current day.</p></div><span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700">{rows.length} bills</span></div>
      <CustomTable rows={rows} columns={columns} />
    </section>
  );
}

export default TodayCarWashBill;
