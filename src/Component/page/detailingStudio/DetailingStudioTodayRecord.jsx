import React from "react";
import CustomTable from "../../common/CustomTable";


function DetailingStudioTodayRecord({ filteredBills = [] }) {

  // 🟨 Define table columns
  const columns = ["Sr_No", "Time", "Car_Name", "Detailing_Master", "Commission", "Bill"];

  // 🟨 Map data into table rows
  const rows = filteredBills.map((bill, index) => ({
    Sr_No: index + 1,
    Time: new Date(bill.createdAt).toLocaleTimeString("en-GB", {
      timeZone: "Asia/Karachi",
    }),
    Car_Name: bill.carNameDetailing,
    Detailing_Master: bill.detailingMaster,
    Commission: bill.commission || 0,
    Bill: bill.detailingBill,
  }));

  return (
    <section className="w-full"><div className="mb-5 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-blue-600">Today</p><h1 className="text-xl font-bold text-slate-800">Today’s detailing bills</h1><p className="text-sm text-slate-500">All premium detailing services billed today.</p></div><span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700">{rows.length} bills</span></div>
      <CustomTable rows={rows} columns={columns} />
    </section>
  );
}

export default DetailingStudioTodayRecord;
