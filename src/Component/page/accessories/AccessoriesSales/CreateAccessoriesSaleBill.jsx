import { Form, Formik } from "formik";
import React, { useEffect, useState } from "react";
import {
  useGetAllAccessoriesItemsQuery,
  useGetAllSaleAccessoriesQuery,
  useUpdateAccessoriesSaleMutation,
} from "../../../../features/Api";

import CustomButton from "../../../common/CustomButton";
import CustomInput from "../../../common/CustomInput";
import CustomSelect from "../../../common/CustomSelect";
import { saleProductValidationSchema } from "../../validations/FormValidation";
import { showToast } from "../../../common/CustomToast";

function CreateAccessoriesSaleBill({
  setCarWashBill,
  setSelectBillForm,
  selectedUpdateRecord,
  setIsOpen,
}) {
  const [products, setProducts] = useState([]);

  // 🔹 Fetch Accessories
  const { data: allAccessoriesItems = [] } = useGetAllAccessoriesItemsQuery();
  const [updateAccessoriesSale] = useUpdateAccessoriesSaleMutation();
  const { data: monthlySalesData = [], refetch } =
    useGetAllSaleAccessoriesQuery("month");

  useEffect(() => {
    if (allAccessoriesItems?.data) {
      setProducts(allAccessoriesItems.data);
    }
  }, [allAccessoriesItems]);

  // 🔹 Initial Values (update mode support)
  const initialValuesForm = {
    category: "accessoriesShop",
    productId: selectedUpdateRecord
      ? products.find(
          (p) => p.productName === selectedUpdateRecord.Product_Name,
        )?._id || ""
      : "",
    quantitySold: selectedUpdateRecord ? selectedUpdateRecord.Quantity : "",
    sellingPrice: selectedUpdateRecord ? selectedUpdateRecord.Price : "",
  };

  // 🔹 Product options for dropdown
  const saleProductOptions = products
    .filter((product) => product.quantity > 0)
    .map((product) => ({
      value: product._id,
      label: product.productName,
      product,
    }));

  // 🔹 Submit handler
  const submitHandler = async (values) => {
    try {
      const selectedProduct = products.find((p) => p._id === values.productId);
      const updatedValues = {
        ...values,
        productName: selectedProduct?.productName || "",
      };

      if (selectedUpdateRecord) {
        // 🔸 Update existing record
        setCarWashBill((prev) =>
          prev.map((item) =>
            item.Id === selectedUpdateRecord.Id ? updatedValues : item,
          ),
        );
      } else {
        // 🔸 Add new sale record
        setCarWashBill((prev) => [...prev, updatedValues]);
      }

      setSelectBillForm("");
    } catch (error) {
      console.error("Error in submitting:", error);
    }
  };
  const updateSaleHandler = async (values) => {
    try {
      // 🟢 Validate the selected record
      if (!selectedUpdateRecord?.Id) {
        showToast("Invalid record selected for update", "error");
        return;
      }

      const response = await updateAccessoriesSale({
        id: selectedUpdateRecord.Id,
        ...values,
      }).unwrap();

      showToast(
        response?.message || "Accessories sale updated successfully!",
        "success",
      );
      setIsOpen(false);
      await refetch();
    } catch (error) {
      const errorMessage = error?.data?.message || "Failed to update record!";
      showToast(errorMessage, "error");
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-1"><div className="mb-6 border-b border-slate-100 px-4 pb-5 pt-3"><p className="text-xs font-bold uppercase tracking-wider text-blue-600">Sales entry</p><h1 className="mt-1 text-xl font-bold text-slate-800">{selectedUpdateRecord ? "Update accessories sale" : "Create accessories sale"}</h1><p className="mt-1 text-sm text-slate-500">Select a product, quantity and final selling amount.</p></div>

      <Formik
        enableReinitialize
        initialValues={initialValuesForm}
        onSubmit={selectedUpdateRecord ? updateSaleHandler : submitHandler}
        validationSchema={saleProductValidationSchema}
      >
        {({ setFieldValue, values }) => {
          const productCost =
            products.find((p) => p._id === values.productId)?.cost || 0;

          const quantity = Number(values.quantitySold) || 0;
          const sellingPrice = Number(values.sellingPrice) || 0;

          const totalCost = productCost * quantity;

          return (
            <Form className="px-4 pb-4">
              {/* Category (fixed) */}
              <CustomInput name="category" type="text"  className="hidden" value={values.category} disabled />

              {/* Product Select */}
              <div className="grid gap-x-4 md:grid-cols-2"><CustomSelect
                name="productId"
                label="Product Name"
                option={saleProductOptions}
                value={values.productId || ""}
                onChange={(e) => {
                  const selectedProductId = e.target.value;
                  setFieldValue("productId", selectedProductId);
                }}
              />

              {/* Quantity */}
              <CustomInput name="quantitySold" type="number" label="Quantity sold" placeholder="0" />
              </div>

              {/* Price */}
              <CustomInput
                name="sellingPrice"
                type="number"
                label="Total selling price (PKR)"
                placeholder="0"
              />
              {sellingPrice < totalCost && values.sellingPrice !== "" && (
                <p className="mt-1 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
                  Selling price is below total cost: PKR {totalCost}
                </p>
              )}

              {/* Submit Button */}
              <div className="mt-6 border-t border-slate-100 pt-5">
                <CustomButton
                  type="submit"
                  className={
                    sellingPrice < totalCost ? "hidden" : " display-block"
                  }
                  title={selectedUpdateRecord ? "Save changes" : "Add sale"}
                />
              </div>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}

export default CreateAccessoriesSaleBill;
