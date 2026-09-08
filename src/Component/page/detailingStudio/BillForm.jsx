import React, { useEffect } from "react";
import { Formik, Form } from "formik";
import { useDispatch, useSelector } from "react-redux";
import { fetchUsers } from "../../../features/createSlice";
import { useGetAllEmployeesQuery, useUpdateDetailingBillMutation } from "../../../features/Api";
import CustomInput from "../../common/CustomInput";
import CustomButton from "../../common/CustomButton";
import CustomSelect from "../../common/CustomSelect";
import { showToast } from "../../common/CustomToast";

function BillForm({
  isOpenUpdateRecod,
  record,
  setIsOpenUpdateRecod,
  setCarWashBill,
  setSelectBillForm,
}) {
  const dispatch = useDispatch();
  const { users } = useSelector((state) => state.user);

  //🟨 Fetch all detailing employees from API
  const { data: allEmployees = [] } = useGetAllEmployeesQuery();
  const [updateDetailingBill] = useUpdateDetailingBillMutation();

  //🟨 Fetch users once when the component mounts
  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  //🟨 Initial form values
  const initialValues = isOpenUpdateRecod
    ? {
        carNameDetailing: record?.CarName || "",
        polish: record?.Polish || "",
        detailingMaster: record?.CarWasher || "",
        detailingBill: record?.Price || "",
        commission: record?.Commission || "",
      }
    : {
        category: "",
        carNameDetailing: "",
        polish: "",
        detailingMaster: "",
        detailingBill: "",
        commission: "",
      };

  //🟨 Add new bill and close form on submit
  const handleSubmit = (values) => {
    setCarWashBill((prev) => [...prev, values]);
    setSelectBillForm("");
  };

  const handleUpdateBill = async (values) => {
    try {
      const response = await updateDetailingBill({ id: record.Id, ...values }).unwrap();
      showToast(response?.message || "Detailing record updated successfully", "success");
      setIsOpenUpdateRecod(false);
    } catch (error) {
      showToast(error?.data?.message || "Failed to update detailing record", "error");
    }
  };

  //🟨 Dropdown options for Detailing Master (employees)
  const detailingMasterOptions = allEmployees.map((emp) => ({
    value: emp.name,
    label: emp.name,
  }));

  //🟨 Dropdown options for polish type
  const detailingPolishOptions = [
    { value: "basic", label: "Basic Polish" },
    { value: "premium", label: "Premium Polish" },
    { value: "ceramic", label: "Ceramic Coating" },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-1">
      {/* Title */}
      <div className="mb-6 border-b border-slate-100 px-4 pb-5 pt-3"><p className="text-xs font-bold uppercase tracking-wider text-blue-600">Detailing billing</p><h1 className="mt-1 text-xl font-bold text-slate-800">{isOpenUpdateRecod ? "Update detailing record" : "Add detailing record"}</h1><p className="mt-1 text-sm text-slate-500">Record the vehicle, selected service and staff commission.</p></div>

      {/* Formik wrapper for form state management */}
      <Formik enableReinitialize initialValues={initialValues} onSubmit={isOpenUpdateRecod ? handleUpdateBill : handleSubmit}>
        {({ setFieldValue, values }) => {
          // Set form category automatically
          useEffect(() => {
            if (!isOpenUpdateRecod) setFieldValue("category", "cardetailng");
          }, [setFieldValue]);

          return (
            <Form className="px-4 pb-4">
              {/* Hidden category field */}
              {!isOpenUpdateRecod && <div className="hidden">
                <CustomInput
                  name="category"
                  type="text"
                  label="Category"
                  value={values.category}
                  disabled
                />
              </div>

              {/* Car name input */}
              <div className="grid gap-x-4 md:grid-cols-2"><CustomInput name="carNameDetailing" type="text" label="Vehicle name" placeholder="e.g. Honda Civic" />

              {/* Polish type select */}
              <CustomSelect
                name="polish"
                label="Polish"
                option={detailingPolishOptions}
                onChange={(e) => setFieldValue("polish", e.target.value)}
              />
              </div>}

              {/* Detailing master select */}
              <div className="grid gap-x-4 md:grid-cols-2"><CustomSelect
                name="detailingMaster"
                label="Detailing Master"
                option={detailingMasterOptions}
                onChange={(e) => setFieldValue("detailingMaster", e.target.value)}
              />

              {/* Bill and Commission inputs */}
              <CustomInput name="detailingBill" type="number" label="Bill amount (PKR)" placeholder="0" />
              </div><CustomInput name="commission" type="number" label="Commission (PKR)" placeholder="0" />

              {/* Submit button */}
              <div className="mt-6 border-t border-slate-100 pt-5">
                <CustomButton type="submit" title={isOpenUpdateRecod ? "Save changes" : "Add to bill"} />
              </div>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}

export default BillForm;
