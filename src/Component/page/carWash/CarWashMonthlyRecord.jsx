import React, { useState } from "react";
import { IoCloseSharp } from "react-icons/io5";
import { useDeleteBillMutation } from "../../../features/Api";
import { showToast } from "../../common/CustomToast";
import CustomTable from "../../common/CustomTable";
import CustomPopup from "../../common/CustomPopup";
import CarWashBill from "./BillForm";


function CarWashMonthlyRecord({ allCarWashBills }) {
  
  // 🟨 Local State
  const [isOpenUpdateRecod, setIsOpenUpdateRecod] = useState(false);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [selectRecordIndex, setSelectRecordIndex] = useState(null);

  // 🟨 RTK Query Hook
  const [deleteBill] = useDeleteBillMutation();


  // 🟨 Table Rows
  const rows = allCarWashBills.map((bills, index) => ({
    Sr_No: index + 1,
    Id: bills._id,
    Date: new Date(bills.createdAt).toLocaleDateString("en-GB", {
      timeZone: "Asia/Karachi",
    }),
    CarName: bills.carName,
    CarWasher: bills.carWasher,
    Price: bills.bill,
    Commission: bills?.commission,
  }));

  // 🟨 Table Columns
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

  // 🟨 Update Record
  const updateRecordHandler = (record) => {
    setSelectRecordIndex(record);
    setIsOpenUpdateRecod(true);
  };

  // 🟨 Close Update Modal
  const updateRecordCloseHandler = () => {
    setIsOpenUpdateRecod(false);
  };

  // 🟨 Delete Record
  const deleteRecordHandler = (record) => {
    setSelectRecordIndex(record);
    setShowDeletePopup(true);
  };

  // 🟨 Confirm Delete
  const confirmDeleteHandler = async () => {
    try {
      const response = await deleteBill(selectRecordIndex.Id).unwrap();
      if (response.message === "Bill deleted successfully") {
        showToast(response?.message, "success");
        setTimeout(() => setShowDeletePopup(false), 1000);
      }
      // Optionally: refetch or trigger state update here
    } catch (error) {
      const errorMessage = error?.data?.message || "Something went wrong!";
      showToast(errorMessage, "error");
    }
  };

  return (
    <section className="w-full">
      {/* Heading */}
      <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-bold uppercase tracking-wider text-blue-600">Monthly overview</p><h1 className="text-xl font-bold text-slate-800">Car wash bill records</h1><p className="text-sm text-slate-500">Manage this month’s completed wash bills.</p></div>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700">{rows.length} records</span>
      </div>

      {/* Table */}
      <div>
        <CustomTable
          rows={rows}
          columns={columns}
          onClick={updateRecordHandler}
          onClickDelete={deleteRecordHandler}
        />
      </div>

      {/* Update Record Popup */}
      {isOpenUpdateRecod && (
        <div className="fixed h-[100vh] w-full top-0 left-0 bg-[rgba(0,0,0,0.7)] flex items-center justify-center z-50">
          <div className="max-h-[90vh] w-[92%] overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:w-[580px]">
            <div className="flex justify-end">
              <button type="button" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" onClick={updateRecordCloseHandler}><IoCloseSharp size={20} /></button>
            </div>
            <div>
              <CarWashBill
                isOpenUpdateRecod={isOpenUpdateRecod}
                record={selectRecordIndex}
                setIsOpenUpdateRecod={setIsOpenUpdateRecod}
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Popup */}
      {showDeletePopup && (
        <CustomPopup
          show={showDeletePopup}
          heading="Delete Record?"
          title="Are you sure you want to delete this record?"
          cancelText="Cancel"
          confirmText="Delete"
          onCancel={() => setShowDeletePopup(false)}
          onConfirm={confirmDeleteHandler}
        />
      )}
    </section>
  );
}

export default CarWashMonthlyRecord;
