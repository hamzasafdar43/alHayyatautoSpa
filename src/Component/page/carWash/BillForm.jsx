import { Form, Formik } from "formik";
import React, { useEffect } from "react";
import {
  useGetAllEmployeesQuery,
  useUpdateBillMutation,
} from "../../../features/Api";

import CustomButton from "../../common/CustomButton";
import CustomInput from "../../common/CustomInput";
import CustomSelect from "../../common/CustomSelect";
import { fetchUsers } from "../../../features/createSlice";
import { showToast } from "../../common/CustomToast";
import { useDispatch } from "react-redux";

function BillForm({
  isOpenUpdateRecod,
  record,
  setIsOpenUpdateRecod,
  setCarWashBill,
  setSelectBillForm,
}) {
  const dispatch = useDispatch();

  // 🟨 RTK Query Hooks
  const { data: allEmployees = [] } = useGetAllEmployeesQuery();
  const [updateBill] = useUpdateBillMutation();

  // 🟨 Fetch Users (Redux)
  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  // 🟨 Initial Values
  const initialValues = isOpenUpdateRecod
    ? {
        carName: record?.CarName || "",
        carWasher: record?.CarWasher || "",
        bill: record?.Price || "",
        phoneNumber: record?.phoneNumber || "",
        commission: record?.Commission || "",
      }
    : {
        category: "",
        carName: "",
        carWasher: "",
        bill: "",
        phoneNumber: "",
        commission: "",
      };

  // 🟨 Car Washer Dropdown Options
  const carWasherOptions = allEmployees.map((emp) => ({
    value: emp.name,
    label: emp.name,
  }));

  // 🟨 Create Bill Handler
  const handleCreateBill = (values) => {
    setCarWashBill((prev) => [...prev, values]);
    setSelectBillForm("");
  };

  // 🟨 Update Bill Handler
  const handleUpdateBill = async (values) => {
    try {
      const response = await updateBill({ id: record.Id, ...values }).unwrap();
      if (response.message === "Car wash bill updated successfully") {
        showToast(response.message, "success");
        setTimeout(() => setIsOpenUpdateRecod(false), 1500);
      }
    } catch (error) {
      const msg = error?.data?.message || "Something went wrong!";
      showToast(msg, "error");
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-1">
      <div className="mb-6 border-b border-slate-100 px-4 pb-5 pt-3">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Car wash billing</p>
        <h1 className="mt-1 text-xl font-bold text-slate-800">{isOpenUpdateRecod ? "Update wash record" : "Add wash record"}</h1>
        <p className="mt-1 text-sm text-slate-500">Record the vehicle, assigned washer and payment details.</p>
      </div>

      <Formik
        initialValues={initialValues}
        onSubmit={isOpenUpdateRecod ? handleUpdateBill : handleCreateBill}
      >
        {({ setFieldValue, values }) => {
          useEffect(() => {
            if (!isOpenUpdateRecod) setFieldValue("category", "CarWash");
          }, [setFieldValue]);

          return (
            <Form className="px-4 pb-4">
              {/* Category */}
              {!isOpenUpdateRecod && (
                
                <CustomInput
                  name="category"
                  type="text"
                  value={values.category}
                  className="hidden"
                  disabled
                />
              )}

              {/* Car Name */}
              <div className="grid gap-x-4 md:grid-cols-2">
              <CustomInput name="carName" type="text" label="Vehicle name" placeholder="e.g. Toyota Corolla" />

              {/* Car Washer */}
              <CustomSelect
                name="carWasher"
                label="Car Washer"
                option={carWasherOptions}
                onChange={(e) => setFieldValue("carWasher", e.target.value)}
              />
              </div>

              <div className="grid gap-x-4 md:grid-cols-2">
                <CustomInput name="bill" type="number" label="Bill amount (PKR)" placeholder="0" />
                <CustomInput name="commission" type="number" label="Commission (PKR)" placeholder="0" />
              </div>

              {/* Phone Number (only for new record) */}
              {!isOpenUpdateRecod && (
                <CustomInput
                  name="phoneNumber"
                  type="text"
                  label="Customer phone number"
                  placeholder="03XX XXXXXXX"
                />
              )}

              {/* Submit / Update */}
              <div className="mt-6 border-t border-slate-100 pt-5">
                <CustomButton
                  type="submit"
                  title={isOpenUpdateRecod ? "Save changes" : "Add to bill"}
                />
              </div>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}

export default BillForm;
