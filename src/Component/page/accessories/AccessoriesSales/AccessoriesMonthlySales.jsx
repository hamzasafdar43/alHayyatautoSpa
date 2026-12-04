import React, { useState } from "react";
import CustomTable from "../../../common/CustomTable";
import SaleItemsAccessoriesShop from "./CreateAccessoriesSaleBill"
import CustomModal from "../../../common/CustomModal";
import CustomPopup from "../../../common/CustomPopup";
import { useDeleteAccessoriesSaleMutation, useGetAllSaleAccessoriesQuery } from "../../../../features/Api";
import { showToast } from "../../../common/CustomToast";


function AccessoriesMonthlySales() {
  const [isOpen, setIsOpen] = useState(false)
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [selectRecordIndex, setSelectRecordIndex] = useState(null);
  const [deleteAccessoriesSale, { isLoading: isDeleting }] = useDeleteAccessoriesSaleMutation();
  const { data: monthlySalesData = [] , refetch  : refetchDelete  } = useGetAllSaleAccessoriesQuery("month");

  // 🟢 Prepare rows for the table
  const rows = monthlySalesData.map((sale, index) => ({
    Sr_No: index + 1,
    Date: new Date(sale.createdAt).toLocaleDateString("en-GB", {
      timeZone: "Asia/Karachi",
    }),
    Id: sale._id,
    Product_Name: sale.productId?.productName || "N/A",
    Product_Image: `${import.meta.env.VITE_BASE_URL}uploads/${sale.productId?.image}`,
    Quantity: sale.quantitySold,
    Price: `${sale.sellingPrice}`,

  }));

  const columns = [
    "Sr_No",
    "Date",
    "Id",
    "Product_Name",
    "Product_Image",
    "Quantity",
    "Price",
    "Actions",
  ];

  const deleteAccessoriesShopRecordHandler = (record) => {
    setSelectRecordIndex(record);
    setShowDeletePopup(true);
  };

  const updateAccessoriesShopRecordHandler = (record) => {
    try {
      setSelectRecordIndex(record)
      setIsOpen(true)
    } catch (error) {
      console.log("error", error)
    }
  }

  const handleConfirmDelete = async () => {
    try {
      if (!selectRecordIndex?.Id) return showToast("Invalid record ID", "error");

      const response = await deleteAccessoriesSale(selectRecordIndex.Id).unwrap();

      showToast(response?.message || "Record deleted successfully", "success");
      setShowDeletePopup(false);

      await refetchDelete()

    } catch (error) {
      const errorMessage = error?.data?.message || "Failed to delete record!";
      showToast(errorMessage, "error");
    }
  };

  return (
    <section className="w-full"><div className="mb-5 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-blue-600">Monthly overview</p><h1 className="text-xl font-bold text-slate-800">Monthly sales records</h1><p className="text-sm text-slate-500">Review every accessories item sold this month.</p></div><span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700">{rows.length} sales</span></div>
        <CustomTable rows={rows} columns={columns} onClickDelete={deleteAccessoriesShopRecordHandler} onClick={updateAccessoriesShopRecordHandler} />
      <div>
        {isOpen &&
          <CustomModal isOpen={isOpen} onClose={() => setIsOpen(false)}>
            <SaleItemsAccessoriesShop selectedUpdateRecord={selectRecordIndex} setIsOpen={setIsOpen} />
          </CustomModal>

        }
      </div>
      {showDeletePopup && (
        <CustomPopup
          show={showDeletePopup}
          heading="Delete Record?"
          title={
            isDeleting
              ? "Deleting record, please wait..."
              : "Are you sure you want to delete this record?"
          }
          cancelText="Cancel"
          confirmText={isDeleting ? "Deleting..." : "Delete"}
          onCancel={() => setShowDeletePopup(false)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </section>
  );
}

export default AccessoriesMonthlySales;
