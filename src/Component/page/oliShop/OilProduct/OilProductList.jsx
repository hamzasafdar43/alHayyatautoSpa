import { useEffect, useState } from "react";
import { useDeleteOilShopProductMutation, useGetAllOilShopProductsQuery } from "../../../../features/Api";
import CreateOilProduct from "./CreateOilProduct";
import CustomModal from "../../../common/CustomModal";
import CustomPopup from "../../../common/CustomPopup";
import CustomTable from "../../../common/CustomTable";
import { showToast } from "../../../common/CustomToast";

function OilProductList() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showLowStock, setShowLowStock] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [products, setProducts] = useState([]);
  const { data: allOilProducts = {}, refetch } = useGetAllOilShopProductsQuery();
  const [deleteOilProduct, { isLoading: isDeleting }] = useDeleteOilShopProductMutation();
  useEffect(() => { if (allOilProducts?.data) setProducts(allOilProducts.data); }, [allOilProducts]);

  const lowStockProducts = products.filter((product) => (Number(product.quantity) || 0) < 2);
  const stockValue = products.reduce((sum, product) => sum + (Number(product.cost) || 0) * (Number(product.quantity) || 0), 0);
  const totalUnits = products.reduce((sum, product) => sum + (Number(product.quantity) || 0), 0);
  const displayedProducts = (showLowStock ? lowStockProducts : products).filter((product) => product.productName?.toLowerCase().includes(searchTerm.trim().toLowerCase()));
  const columns = ["Sr_No", "Id", "Product_Image", "Product_Name", "Product_Quantity", "Price", "Cost", "Actions"];
  const rows = displayedProducts.map((product, index) => ({ Sr_No: index + 1, Id: product?._id, Product_Image: `${import.meta.env.VITE_BASE_URL}uploads/${product?.image}`, Product_Name: product?.productName, Product_Quantity: product?.quantity, Price: product?.price, Cost: product?.cost }));

  const deleteProduct = async () => { if (!selectedRecord?.Id) return showToast("Invalid record selected!", "error"); try { const response = await deleteOilProduct(selectedRecord.Id).unwrap(); showToast(response?.message || "Oil product deleted successfully!", "success"); setShowDeletePopup(false); await refetch(); } catch (error) { showToast(error?.data?.message || "Failed to delete record!", "error"); } };

  return <main className="min-h-screen bg-slate-50 px-4 pb-14 pt-6 sm:px-6 lg:px-8"><div className="mx-auto max-w-7xl">
    <header className="mb-6 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-700 px-6 py-7 text-white shadow-lg sm:flex sm:items-center sm:justify-between"><div><p className="text-sm font-medium text-slate-300">Inventory management</p><h1 className="mt-1 text-2xl font-bold">Oil shop stock</h1><p className="mt-2 text-sm text-slate-300">Track lubricants, stock value and products ready for restocking.</p></div><button type="button" onClick={() => { setSelectedRecord(null); setIsModalOpen(true); }} className="mt-5 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-800 shadow-sm transition hover:bg-slate-100 sm:mt-0">+ Add product</button></header>
    <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StockCard label="Products" value={products.length} detail="Active oil products" tone="blue" /><StockCard label="Units in stock" value={totalUnits} detail="Available inventory" tone="emerald" /><StockCard label="Low stock" value={lowStockProducts.length} detail="Click to view restock items" tone="amber" active={showLowStock} onClick={() => setShowLowStock((current) => !current)} /><StockCard label="Stock value" value={`PKR ${stockValue.toLocaleString("en-PK")}`} detail="Based on purchase cost" tone="violet" /></section>
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-blue-600">Product catalogue</p><h2 className="text-xl font-bold text-slate-800">{showLowStock ? "Low-stock oil products" : "All oil products"}</h2><p className="text-sm text-slate-500">{showLowStock ? "These products have fewer than two items remaining and need restocking." : "Update quantity, price and purchase cost from one place."}</p></div><div className="flex flex-wrap items-center gap-3"><input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search products" className="h-10 w-52 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />{showLowStock && <button type="button" onClick={() => setShowLowStock(false)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">Show all</button>}<span className={`rounded-full px-3 py-1 text-sm font-bold ${showLowStock ? "bg-amber-50 text-amber-700" : "bg-blue-50 text-blue-700"}`}>{displayedProducts.length} items</span></div></div><CustomTable rows={rows} columns={columns} onClickDelete={(record) => { setSelectedRecord(record); setShowDeletePopup(true); }} onClick={(record) => { setSelectedRecord(record); setIsModalOpen(true); }} /></section>
    {isModalOpen && <CustomModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}><CreateOilProduct selectedRecord={selectedRecord} setIsOpen={setIsModalOpen} /></CustomModal>}
    {showDeletePopup && <CustomPopup show={showDeletePopup} heading="Delete product?" title="Are you sure you want to delete this oil product?" cancelText="Cancel" confirmText={isDeleting ? "Deleting..." : "Delete"} onCancel={() => setShowDeletePopup(false)} onConfirm={deleteProduct} />}
  </div></main>;
}

function StockCard({ label, value, detail, tone, onClick, active }) { const styles = { blue: "border-blue-100 bg-blue-50 text-blue-700", emerald: "border-emerald-100 bg-emerald-50 text-emerald-700", amber: "border-amber-100 bg-amber-50 text-amber-700", violet: "border-violet-100 bg-violet-50 text-violet-700" }; const content = <><p className="text-sm font-semibold">{label}</p><p className="mt-2 text-3xl font-bold">{value}</p><p className="mt-1 text-xs font-medium opacity-80">{detail}</p></>; return onClick ? <button type="button" onClick={onClick} className={`rounded-2xl border p-5 text-left transition hover:-translate-y-0.5 hover:shadow-md ${styles[tone]} ${active ? "ring-2 ring-amber-400 ring-offset-2" : ""}`}>{content}</button> : <article className={`rounded-2xl border p-5 ${styles[tone]}`}>{content}</article>; }

export default OilProductList;
