import React from 'react';
import CustomTable from '../../../common/CustomTable';


function AccessoriesTodaySales({ dailySales }) {
  const columns = [
    "Sr_No",
    "Time", // 🔁 Changed from Date → Time
    "Id",
    "Product_Name",
    "Product_Image",
    "Quantity",
    "Price",
  ];

  // ✅ Map dailySales to table rows with TIME instead of DATE
  const rows = dailySales?.map((sale, index) => ({
    Sr_No: index + 1,
    Time: new Date(sale.createdAt).toLocaleTimeString(),
  Id: sale._id,
    Product_Name: sale.productId?.productName || "N/A",
    Product_Image: `${import.meta.env.VITE_BASE_URL}uploads/${sale.productId?.image}`,
    Quantity: sale.quantitySold,
    Price: `PKR ${sale.sellingPrice}`,
  })) || [];

  return (
    <section className="w-full"><div className="mb-5 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-blue-600">Today</p><h1 className="text-xl font-bold text-slate-800">Today’s sales records</h1><p className="text-sm text-slate-500">Every accessories product sold during the current day.</p></div><span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700">{rows.length} sales</span></div>

      <CustomTable
        rows={rows}
        columns={columns}
      />
    </section>
  );
}

export default AccessoriesTodaySales;
