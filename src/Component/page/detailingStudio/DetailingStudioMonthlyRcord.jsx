import React, { useState } from "react";
import { IoCloseSharp } from "react-icons/io5";
import { useDeleteDetailingBillMutation } from "../../../features/Api";
import CustomTable from "../../common/CustomTable";
import CustomButton from "../../common/CustomButton";
import { showToast } from "../../common/CustomToast";
import DetailingBillForm from "./BillForm";


function DetailingStudioMonthlyRecord({ allCarWashBills = [] }) {
  const [isOpenDeleteRecord, setIsOpenDeleteRecord] = useState(false);
  const [isOpenUpdateRecord, setIsOpenUpdateRecord] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  const [deleteDetailingBill] = useDeleteDetailingBillMutation();

  // 🟨 Prepare table rows
  const rows = allCarWashBills.map((bill, index) => ({
    Sr_No: index + 1,
    Id: bill._id,
    Date: new Date(bill.createdAt).toLocaleDateString("en-GB", {
      timeZone: "Asia/Karachi",
    }),
    CarName: bill.carNameDetailing,
    Polish: bill.polish,
    CarWasher: bill.detailingMaster,
    Price: bill.detailingBill,
    Commission: bill.commission || 0,
  }));

  // 🟨 Open edit modal
  const handleUpdateRecord = (record) => {
    setSelectedRecord(record);
    setIsOpenUpdateRecord(true);
  };

  // 🟨 Open delete confirmation modal
  const handleDeleteRecord = (record) => {
    setSelectedRecord(record);
    setIsOpenDeleteRecord(true);
  };

  // 🟨 Confirm delete action
  const handleConfirmDelete = async () => {
    try {
      const response = await deleteDetailingBill(selectedRecord.Id).unwrap();
      showToast(response?.message || "Detailing record deleted successfully", "success");
      setIsOpenDeleteRecord(false);
    } catch (error) {
      const errorMsg = error?.data?.message || "Failed to delete record!";
      showToast(errorMsg, "error");
    }
  };

  // 🟨 Table column headers
  const columns = [
    "Sr_No",
    "Id",
    "Date",
    "CarName",
    "CarWasher",
    "Price",
    "Commission",
    "Actions",
  ];

  return (
    <section className="w-full">
      {/* ===== Header ===== */}
      <div className="mb-5 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-blue-600">Monthly overview</p><h1 className="text-xl font-bold text-slate-800">Detailing bill records</h1><p className="text-sm text-slate-500">Manage this month’s detailing services and payouts.</p></div><span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700">{rows.length} records</span></div>

      {/* ===== Records Table ===== */}
      <CustomTable
        rows={rows}
        columns={columns}
        onClick={handleUpdateRecord}
        onClickDelete={handleDeleteRecord}
      />

      {/* ===== Update Modal ===== */}
      {isOpenUpdateRecord && (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.7)] flex items-center justify-center z-50">
          <div className="max-h-[90vh] w-[92%] overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:w-[580px]">
            <div className="flex justify-end mb-2">
              <button type="button" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" onClick={() => setIsOpenUpdateRecord(false)}><IoCloseSharp size={22} /></button>
            </div>

            <DetailingBillForm
              isOpenUpdateRecod={isOpenUpdateRecord}
              record={selectedRecord}
              setIsOpenUpdateRecod={setIsOpenUpdateRecord}
            />
          </div>
        </div>
      )}

      {/* ===== Delete Confirmation Modal ===== */}
      {isOpenDeleteRecord && (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.7)] flex items-center justify-center z-50">
          <div className="w-[92%] rounded-2xl bg-white px-6 py-7 shadow-2xl sm:w-[420px]">
            <h1 className="text-center text-lg font-bold text-slate-800">
              Are you sure you want to delete this record?
            </h1>

            <div className="flex gap-8 my-8 justify-center">
              <CustomButton title="Delete" className="!h-11 !w-[130px] !bg-red-600"
                onClick={handleConfirmDelete}
              />
              <CustomButton
                title="Cancel"
                className="!h-11 !w-[130px]"
                onClick={() => setIsOpenDeleteRecord(false)}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default DetailingStudioMonthlyRecord;
