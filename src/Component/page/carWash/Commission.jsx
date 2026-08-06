import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { fetchUsers } from "../../../features/createSlice";
import {
  useGetAllBillsQuery,
  useGetAllEmployeesQuery,
  useGetCarWashBillByDateQuery,
  useUpdateCommissionStatusMutation,
} from "../../../features/Api";
import CustomTable from "../../common/CustomTable";
import CustomButton from "../../common/CustomButton";
import CustomPopup from "../../common/CustomPopup";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";


function Commission() {
  const dispatch = useDispatch();

  // 🟨 State Management
  const [selectedCarWasher, setSelectedCarWasher] = useState("");
  const [filterType, setFilterType] = useState("day");
  const [startDate, setStartDate] = useState(new Date());
  const [selectAllMode, setSelectAllMode] = useState(false);
  const [showPopup, setShowPopup] = useState(false);

  // 🟨 API Queries
  const { data: allBills = [], refetch: refetchAllBills } = useGetAllBillsQuery(filterType);
  const { data: carWashBillsByDate = [], refetch: refetchByDate } = useGetCarWashBillByDateQuery(startDate);
  const { data: allEmployees = [] } = useGetAllEmployeesQuery();
  const [updateCommission] = useUpdateCommissionStatusMutation();

  // 🟨 Fetch Users on Mount
  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  // 🟨 Helpers — Filtering and Derived Data
  const filterBillsByWasher = (bills) =>
    selectedCarWasher ? bills.filter((bill) => bill.carWasher === selectedCarWasher) : bills;

  const billsToUse =
    filterType === "custom" ? filterBillsByWasher(carWashBillsByDate) : filterBillsByWasher(allBills);

  const pendingBills = billsToUse.filter((b) => b.commissionStatus === "pending");
  const paidBills = billsToUse.filter((b) => b.commissionStatus === "Paid");

  const totalPending = pendingBills.reduce((sum, b) => sum + parseFloat(b.commission || 0), 0);
  const totalPaid = paidBills.reduce((sum, b) => sum + parseFloat(b.commission || 0), 0);

  // 🟨 Table Data
  const columns = ["Sr_No", "Date", "Name", "Commission", "Status"];
  const rows = billsToUse.map((record, i) => ({
    Sr_No: i + 1,
    Id: record._id,
    Date: new Date(record.createdAt).toLocaleDateString(),
    Name: record.carWasher,
    Commission: record.commission,
    Status: record.commissionStatus || "Pending",
  }));

  // 🟨 Update Single Record
  const handleUpdateSingle = async (record) => {

    try {
      console.log("id..." , record.Id)
     const res =  await updateCommission({ _id: record.Id }).unwrap();
      console.log("res..." , res)
      filterType === "custom" ? await refetchByDate() : await refetchAllBills();
    } catch (err) {
      console.error("Error updating commission:", err);
    }
  };

  // 🟨 Popup Handlers
  const handleCancel = () => setShowPopup(false);

  const handleConfirm = async () => {
    try {
      const pendingIds = pendingBills.map((bill) => bill._id);

      for (const _id of pendingIds) {
        await updateCommission({ _id }).unwrap();
      }

      if (filterType === "custom") await refetchByDate();
      else await refetchAllBills();

      setShowPopup(false);
      setSelectAllMode(false);
    } catch (error) {
      console.error("Error marking all as paid:", error);
    }
  };

  // 🟨 Select All Toggle
  const handleSelectAllClick = () => {
    selectAllMode ? setSelectAllMode(false) : setShowPopup(true);
  };


  return (
    <section className="w-full">
      <div className="mb-5"><p className="text-xs font-bold uppercase tracking-wider text-blue-600">Staff payouts</p><h1 className="text-xl font-bold text-slate-800">Commission management</h1><p className="mt-1 text-sm text-slate-500">Review, filter and mark car-washer commission payments.</p></div>
      {/* Filters Section */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex lg:items-end lg:justify-between">
        {/* Car Washer Dropdown */}
        <div className="flex-1 min-w-[250px]">
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">Car washer</label>
          <select
            className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            onChange={(e) => setSelectedCarWasher(e.target.value)}
            value={selectedCarWasher}
          >
            <option value="">-- Select Car Washer --</option>
            {allEmployees.map((user, idx) => (
              <option key={idx} value={user.name}>
                {user.name}
              </option>
            ))}
          </select>
        </div>

        {/* Filter Type + Date Picker + Select All */}
        <div className="mt-4 flex flex-1 flex-col gap-3 sm:flex-row sm:items-end lg:mt-0">
          <div className="w-full"><label className="mb-1.5 block text-sm font-semibold text-slate-700">Report period</label>
          <select
            className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="day">Day</option>
            <option value="month">Month</option>
            <option value="year">Year</option>
            <option value="custom">Custom</option>
          </select>
          </div>

          {filterType === "custom" && (
            <DatePicker
              selected={startDate}
              onChange={(date) => setStartDate(date)}
              className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-blue-500 sm:w-auto"
            />
          )}

          <CustomButton
            title={selectAllMode ? "Unselect All" : "Select All"}
            className="!h-11 !w-full sm:!w-[150px]"
            onClick={handleSelectAllClick}
          />
        </div>
      </div>

      {/* Table Section */}
      {selectedCarWasher && billsToUse.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-lg font-semibold text-slate-700">
          No records found for{" "}
          <span className="text-blue-600">{selectedCarWasher}</span> on selected {filterType}.
        </div>
      ) : (
        <>
          <CustomTable rows={rows} columns={columns} updateCommissionStatus={handleUpdateSingle} selectedAll={selectAllMode} />

          {selectedCarWasher && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-amber-100 bg-amber-50 p-4"><p className="text-sm font-semibold text-amber-800">Pending · {selectedCarWasher}</p><p className="mt-1 text-xl font-bold text-amber-700">PKR {totalPending}</p></div>
              <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4"><p className="text-sm font-semibold text-emerald-800">Paid · {selectedCarWasher}</p><p className="mt-1 text-xl font-bold text-emerald-700">PKR {totalPaid}</p></div>
            </div>
          )}
        </>
      )}

      {/* Popup */}
      {showPopup && (
        <CustomPopup
          show={showPopup}
          heading="Mark All as Paid?"
          title="This will mark all pending commissions as 'Paid'. Do you want to continue?"
          cancelText="Cancel"
          confirmText="Confirm"
          onCancel={handleCancel}
          onConfirm={handleConfirm}
        />
      )}
    </section>
  );
}

export default Commission;
