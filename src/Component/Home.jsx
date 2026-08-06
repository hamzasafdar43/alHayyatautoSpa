import React, { useEffect, useMemo, useRef, useState } from "react";
import { FiChevronRight, FiFileText, FiPrinter, FiShoppingBag, FiTrash2 } from "react-icons/fi";
import { useReactToPrint } from "react-to-print";
import { useSubmitCarWashBillMutation } from "../features/Api";
import CustomButton from "./common/CustomButton";
import Discount from "./page/discount/Discount";
import SaleItemsAccessoriesShop from "./page/accessories/AccessoriesSales/CreateAccessoriesSaleBill";
import CarWashBill from "./page/carWash/BillForm";
import GenerateBillDetailingStudio from "./page/detailingStudio/BillForm";
import CreateOilSaleBill from "./page/oliShop/OilSales/CreateOilSaleBill";
import { showToast } from "./common/CustomToast";

const billingSections = [
  { title: "Car Wash", key: "carWash" },
  { title: "Oil Shop", key: "oliShop" },
  { title: "Accessories", key: "Accessories" },
  { title: "Detailing", key: "detailing_studio" },
  { title: "Discount", key: "discount" },
];

const formatAmount = (amount) =>
  new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(
    Number(amount) || 0,
  );

function getLineItem(item) {
  if (item.category === "discount") return null;

  if (item.category === "CarWash") {
    return { name: item.carName || "Car Wash Service", detail: item.carWasher, quantity: "Service", amount: item.bill };
  }

  if (item.category === "cardetailng") {
    return { name: item.carNameDetailing || "Detailing Service", detail: item.polish, quantity: "Service", amount: item.detailingBill };
  }

  return {
    name: item.productName || "Product",
    detail: item.category === "oilShop" ? "Oil Shop" : "Accessories",
    quantity: item.quantitySold ? `× ${item.quantitySold}` : "—",
    amount: item.sellingPrice,
  };
}

function Home() {
  const [selectBillForm, setSelectBillForm] = useState("");
  const [billItems, setBillItems] = useState([]);
  const [totalBill, setTotalBill] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [generateBill] = useSubmitCarWashBillMutation();
  const contentRef = useRef();
  const reactToPrintFn = useReactToPrint({ contentRef });

  const lineItems = useMemo(() => billItems.map(getLineItem).filter(Boolean), [billItems]);
  const customer = billItems.find((item) => item.carName || item.phoneNumber);

  useEffect(() => {
    let subtotal = 0;
    let discountAmount = 0;

    billItems.forEach((item) => {
      if (item.category === "CarWash") subtotal += Number(item.bill) || 0;
      else if (item.category === "cardetailng") subtotal += Number(item.detailingBill) || 0;
      else if (item.category === "oilShop" || item.category === "accessoriesShop") subtotal += Number(item.sellingPrice) || 0;
      else if (item.category === "discount") discountAmount += Number(item.discount) || 0;
    });

    setDiscount(discountAmount);
    setTotalBill(Math.max(0, subtotal - discountAmount));
  }, [billItems]);

  const clearBill = () => {
    setBillItems([]);
    setSelectBillForm("");
  };

  const submitbillHandler = async () => {
    try {
      const response = await generateBill(billItems).unwrap();
      if (response?.message === "All records saved successfully") {
        showToast("Invoice saved successfully", "success");
        reactToPrintFn();
        clearBill();
      } else {
        showToast(response?.data?.message || "Insufficient stock for product", "error");
      }
    } catch (error) {
      showToast(error?.data?.message || "Something went wrong", "error");
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 p-3 sm:p-5">
      <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[minmax(0,1fr)_390px]">
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-4 py-4 sm:px-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">Point of sale</p>
            <div className="mt-1 flex items-center justify-between gap-3">
              <h1 className="text-xl font-bold text-slate-900">Create a new bill</h1>
              <span className="hidden text-sm text-slate-500 sm:block">Select a section to add an item</span>
            </div>
          </div>

          <div className="border-b border-slate-100 px-4 py-3 sm:px-6">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {billingSections.map((section) => (
                <button
                  key={section.key}
                  type="button"
                  onClick={() => setSelectBillForm(section.key)}
                  className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${selectBillForm === section.key
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                >
                  {section.title}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-[390px] px-4 py-5 sm:px-6">
            {!selectBillForm && (
              <div className="flex min-h-[350px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                <div className="mb-3 rounded-full bg-blue-100 p-3 text-blue-600"><FiShoppingBag size={22} /></div>
                <h2 className="font-semibold text-slate-800">Start adding items</h2>
                <p className="mt-1 max-w-xs text-sm leading-5 text-slate-500">Choose a billing section above to create a clean customer invoice.</p>
              </div>
            )}
            {selectBillForm === "carWash" && <CarWashBill setCarWashBill={setBillItems} setSelectBillForm={setSelectBillForm} />}
            {selectBillForm === "oliShop" && <CreateOilSaleBill setCarWashBill={setBillItems} setSelectBillForm={setSelectBillForm} />}
            {selectBillForm === "Accessories" && <SaleItemsAccessoriesShop setCarWashBill={setBillItems} setSelectBillForm={setSelectBillForm} />}
            {selectBillForm === "detailing_studio" && <GenerateBillDetailingStudio setCarWashBill={setBillItems} setSelectBillForm={setSelectBillForm} />}
            {selectBillForm === "discount" && <Discount setCarWashBill={setBillItems} setSelectBillForm={setSelectBillForm} />}
          </div>
        </section>

        <aside className="lg:sticky lg:top-5 lg:h-fit">
          <div ref={contentRef} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="bg-slate-900 px-5 py-4 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2"><FiFileText className="text-blue-300" /><span className="font-bold">AL HAYAT AUTO SPA</span></div>
                <span className="rounded bg-white/10 px-2 py-1 text-[11px] font-medium">DRAFT INVOICE</span>
              </div>
              <p className="mt-1 text-xs text-slate-300">Professional vehicle care &amp; auto essentials</p>
            </div>

            <div className="px-5 py-4">
              <div className="flex items-start justify-between border-b border-slate-100 pb-3 text-sm">
                <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Customer</p><p className="mt-1 font-semibold text-slate-800">{customer?.carName || customer?.carNameDetailing || "Walk-in customer"}</p>{customer?.phoneNumber && <p className="text-xs text-slate-500">{customer.phoneNumber}</p>}</div>
                <div className="text-right"><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Date</p><p className="mt-1 font-medium text-slate-700">{new Date().toLocaleDateString("en-GB")}</p></div>
              </div>

              <div className="mt-3">
                <div className="grid grid-cols-[1fr_auto_auto] gap-3 border-b border-slate-100 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400"><span>Item</span><span>Qty</span><span className="text-right">Amount</span></div>
                {lineItems.length ? lineItems.map((item, index) => (
                  <div key={`${item.name}-${index}`} className="grid grid-cols-[1fr_auto_auto] gap-3 border-b border-slate-100 py-3 text-sm">
                    <div className="min-w-0"><p className="truncate font-semibold text-slate-700">{item.name}</p>{item.detail && <p className="truncate text-xs text-slate-400">{item.detail}</p>}</div>
                    <span className="pt-0.5 text-slate-500">{item.quantity}</span>
                    <span className="pt-0.5 text-right font-semibold text-slate-700">Rs {formatAmount(item.amount)}</span>
                  </div>
                )) : <div className="py-8 text-center text-sm text-slate-400">Your invoice is empty</div>}
              </div>

              <div className="space-y-2 pt-4 text-sm">
                <div className="flex justify-between text-slate-500"><span>Subtotal</span><span>Rs {formatAmount(totalBill + discount)}</span></div>
                {discount > 0 && <div className="flex justify-between font-medium text-emerald-600"><span>Discount</span><span>− Rs {formatAmount(discount)}</span></div>}
                <div className="flex items-center justify-between border-t border-slate-200 pt-3"><span className="font-bold text-slate-900">Total payable</span><span className="text-xl font-bold text-slate-900">Rs {formatAmount(totalBill)}</span></div>
              </div>
            </div>
            <div className="border-t border-slate-100 bg-slate-50 px-5 py-3 text-center text-xs text-slate-500">Thank you for choosing Al Hayat Auto Spa</div>
          </div>

          {billItems.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button type="button" onClick={clearBill} className="flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"><FiTrash2 /> Clear</button>
              <button type="button" onClick={submitbillHandler} className="flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white transition hover:bg-blue-700"><FiPrinter /> Save &amp; Print <FiChevronRight /></button>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}

export default Home;
