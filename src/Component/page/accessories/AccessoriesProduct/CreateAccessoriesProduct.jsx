import React, { useEffect, useState } from "react";
import { Formik, Form } from "formik";
import { useAddAccessoriesItemMutation, useGetAllAccessoriesItemsQuery, useUpdateAccessoriesItemsMutation } from "../../../../features/Api";
import CustomInput from "../../../common/CustomInput";
import CustomButton from "../../../common/CustomButton";
import { addProductValidationSchema } from "../../validations/FormValidation";
import { showToast } from "../../../common/CustomToast";

function CreateAccessoriesProduct({ setIsOpen, selectRecordIndex }) {
  const [previewImage, setPreviewImage] = useState(null);
  const [addProduct] = useAddAccessoriesItemMutation();
  const { refetch } = useGetAllAccessoriesItemsQuery();
  const [updateAccessoriesItems] = useUpdateAccessoriesItemsMutation();
  useEffect(() => { setPreviewImage(selectRecordIndex?.Product_Image || null); }, [selectRecordIndex]);
  const initialValues = { productName: selectRecordIndex?.Product_Name || "", image: selectRecordIndex?.Product_Image || "", price: selectRecordIndex?.Price || "", cost: selectRecordIndex?.Cost || "", quantity: selectRecordIndex?.Product_Quantity || "" };
  const submit = async (values) => { const formData = new FormData(); Object.entries(values).forEach(([key, value]) => formData.append(key, value)); try { const response = await addProduct(formData).unwrap(); await refetch(); showToast(response?.message || "Product added successfully!", "success"); setIsOpen(false); } catch (error) { showToast(error?.data?.message || "Something went wrong!", "error"); } };
  const update = async (values) => { if (!selectRecordIndex?.Id) return showToast("Invalid record selected for update", "error"); const formData = new FormData(); ["productName", "price", "cost", "quantity"].forEach((key) => formData.append(key, values[key])); if (values.image && typeof values.image !== "string") formData.append("image", values.image); try { const response = await updateAccessoriesItems({ id: selectRecordIndex.Id, data: formData }).unwrap(); showToast(response?.message || "Accessories item updated successfully!", "success"); setIsOpen(false); await refetch(); } catch (error) { showToast(error?.data?.message || "Failed to update record!", "error"); } };
  return <div className="rounded-2xl border border-slate-200 bg-white p-1"><div className="mb-6 border-b border-slate-100 px-4 pb-5 pt-3"><p className="text-xs font-bold uppercase tracking-wider text-blue-600">Inventory item</p><h1 className="mt-1 text-xl font-bold text-slate-800">{selectRecordIndex ? "Update accessories product" : "Add accessories product"}</h1><p className="mt-1 text-sm text-slate-500">Set product identity, pricing and available stock.</p></div><Formik initialValues={initialValues} onSubmit={selectRecordIndex ? update : submit} validationSchema={addProductValidationSchema}>{({ setFieldValue }) => <Form className="px-4 pb-4"><div className="grid gap-x-4 md:grid-cols-2"><CustomInput name="productName" type="text" label="Product name" placeholder="e.g. Dashboard polish" /><div>{previewImage && <img src={previewImage} alt="Product preview" className="mb-4 h-24 w-24 rounded-xl border border-slate-200 object-cover" />}<CustomInput name="image" type="file" label="Product image" onChange={(event) => { const file = event.currentTarget.files[0]; if (file) { setFieldValue("image", file); setPreviewImage(URL.createObjectURL(file)); } }} /></div><CustomInput name="price" type="number" label="Selling price (PKR)" placeholder="0" /><CustomInput name="cost" type="number" label="Purchase cost (PKR)" placeholder="0" /><CustomInput name="quantity" type="number" label="Opening quantity" placeholder="0" /></div><div className="mt-6 border-t border-slate-100 pt-5"><CustomButton type="submit" title={selectRecordIndex ? "Save changes" : "Add product"} /></div></Form>}</Formik></div>;
}

export default CreateAccessoriesProduct;
