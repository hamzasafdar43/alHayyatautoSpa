import "react-datepicker/dist/react-datepicker.css";
import React, { useMemo, useRef, useState } from "react";
import DatePicker from "react-datepicker";
import {
  useGetAccessoriesMonthlyDataQuery,
  useGetCarWashMonthlyQuery,
  useGetMonthlyExpensesQuery,
  useGetOilMonthlyDataQuery,
  useGetdetailingByMonthlyQuery,
} from "../../../features/Api";
import { FiCalendar, FiCreditCard, FiDollarSign, FiPackage, FiScissors, FiTrendingUp, FiTruck } from "react-icons/fi";

const money = (value) => new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(Number(value) || 0);
const totals = (records, field) => (Array.isArray(records) ? records : []).reduce((result, item) => ({ amount: result.amount + (Number(item?.[field]) || 0), commission: result.commission + (Number(item?.commission) || 0) }), { amount: 0, commission: 0 });
const productCost = (records) => (Array.isArray(records) ? records : []).reduce((total, item) => total + (Number(item?.productId?.cost) || 0) * (Number(item?.quantitySold) || 1), 0);

function MonthlyHistory() {
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const picker = useRef(null);
  const year = selectedMonth.getFullYear();
  const month = selectedMonth.getMonth() + 1;
  const { data: detailing = [] } = useGetdetailingByMonthlyQuery({ year, month });
  const { data: carWash = [] } = useGetCarWashMonthlyQuery({ year, month });
  const { data: accessories = [] } = useGetAccessoriesMonthlyDataQuery({ year, month });
  const { data: oilShop = [] } = useGetOilMonthlyDataQuery({ year, month });
  const { data: monthlyExpenses = [] } = useGetMonthlyExpensesQuery({ year, month });

  const report = useMemo(() => {
    const wash = totals(carWash, "bill"), detail = totals(detailing, "detailingBill"), oil = totals(oilShop, "sellingPrice"), accessory = totals(accessories, "sellingPrice");
    const oilCost = productCost(oilShop), accessoryCost = productCost(accessories);
    const expenses = totals(monthlyExpenses, "amount").amount;
    const totalSales = wash.amount + detail.amount + oil.amount + accessory.amount;
    const deductions = wash.commission + detail.commission + oilCost + accessoryCost + expenses;
    return { totalSales, deductions, pureProfit: totalSales - deductions, expenses, commission: wash.commission + detail.commission, stockCost: oilCost + accessoryCost, cards: [
      { title: "Car Wash", amount: wash.amount, deduction: wash.commission, label: "Commission", icon: FiTruck, tone: "blue" },
      { title: "Detailing", amount: detail.amount, deduction: detail.commission, label: "Commission", icon: FiScissors, tone: "violet" },
      { title: "Oil Shop", amount: oil.amount, deduction: oilCost, label: "Stock cost", icon: FiPackage, tone: "amber" },
      { title: "Accessories", amount: accessory.amount, deduction: accessoryCost, label: "Stock cost", icon: FiPackage, tone: "cyan" },
    ] };
  }, [accessories, carWash, detailing, monthlyExpenses, oilShop]);

  const monthLabel = selectedMonth.toLocaleDateString("en-PK", { month: "long", year: "numeric" });
  return <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8"><section className="mx-auto max-w-7xl space-y-6">
    <header className="rounded-2xl bg-gradient-to-r from-slate-900 to-slate-700 px-6 py-7 text-white shadow-lg sm:flex sm:items-center sm:justify-between"><div><p className="text-sm font-medium text-slate-300">Business performance</p><h1 className="mt-1 text-2xl font-bold sm:text-3xl">Monthly sales report</h1><p className="mt-2 text-sm text-slate-300">Review revenue, cost of sales and the month’s pure profit.</p></div><button type="button" onClick={() => picker.current?.setOpen(true)} className="mt-5 flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-medium sm:mt-0"><FiCalendar className="text-lg" />{monthLabel}<DatePicker ref={picker} selected={selectedMonth} onChange={setSelectedMonth} showMonthYearPicker dateFormat="MM/yyyy" className="sr-only" /></button></header>
    <div className="grid gap-4 md:grid-cols-3"><Summary label="Total sales" value={report.totalSales} icon={FiDollarSign} tone="blue" /><Summary label="Total deductions" value={report.deductions} icon={FiCreditCard} tone="amber" /><Summary label="Pure profit" value={report.pureProfit} icon={FiTrendingUp} tone={report.pureProfit >= 0 ? "green" : "red"} /></div>
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 px-6 py-5"><h2 className="font-bold text-slate-800">Sales breakdown</h2><p className="mt-1 text-sm text-slate-500">All sales are shown before deductions.</p></div><div className="grid divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4">{report.cards.map((card) => <Department key={card.title} {...card} />)}</div></section>
    <Calculation sales={report.totalSales} commission={report.commission} stockCost={report.stockCost} expenses={report.expenses} profit={report.pureProfit} />
    <ExpenseDetails expenses={monthlyExpenses} />
    <section className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5 sm:flex sm:items-center sm:justify-between"><div><p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">Pure profit</p><p className="mt-1 text-sm text-emerald-900">Total sales less commission, stock costs and monthly expenses (PKR {money(report.expenses)}).</p></div><p className="mt-3 text-2xl font-bold text-emerald-700 sm:mt-0">PKR {money(report.pureProfit)}</p></section>
  </section></main>;
}

function Summary({ label, value, icon: Icon, tone }) { const styles = { blue: "bg-blue-50 text-blue-600", amber: "bg-amber-50 text-amber-600", green: "bg-emerald-50 text-emerald-600", red: "bg-red-50 text-red-600" }; return <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-start justify-between"><p className="text-sm font-medium text-slate-500">{label}</p><span className={`rounded-xl p-2.5 ${styles[tone]}`}><Icon /></span></div><p className="mt-5 text-2xl font-bold text-slate-900">PKR {money(value)}</p></article>; }
function Department({ title, amount, deduction, label, icon: Icon, tone }) { const styles = { blue: "bg-blue-50 text-blue-600 bg-blue-400", violet: "bg-violet-50 text-violet-600 bg-violet-400", amber: "bg-amber-50 text-amber-600 bg-amber-400", cyan: "bg-cyan-50 text-cyan-600 bg-cyan-400" }[tone].split(" "); return <article className="p-5"><span className={`inline-flex rounded-xl p-2.5 ${styles[0]} ${styles[1]}`}><Icon /></span><p className="mt-4 text-sm font-semibold text-slate-700">{title}</p><p className="mt-1 text-xl font-bold text-slate-900">PKR {money(amount)}</p><p className="mt-3 text-xs text-slate-500">{label}: <span className="font-semibold text-slate-700">PKR {money(deduction)}</span></p><div className="mt-3 h-1.5 rounded-full bg-slate-100"><div className={`h-full rounded-full ${styles[2]}`} style={{ width: `${amount ? Math.max(8, ((amount - deduction) / amount) * 100) : 0}%` }} /></div></article>; }
function Calculation({ sales, commission, stockCost, expenses, profit }) { const row = (label, value, minus, strong) => <div className={`flex justify-between border-t border-slate-100 pt-3 ${strong ? "text-base font-bold text-emerald-700" : "text-sm text-slate-600"}`}><span>{label}</span><span>{minus ? "− " : ""}PKR {money(value)}</span></div>; return <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="font-bold text-slate-800">Profit calculation</h2><p className="mt-1 text-sm text-slate-500">Every amount used to calculate pure profit.</p><div className="mt-5 space-y-3">{row("Gross sales", sales)}{row("Less employee commission", commission, true)}{row("Less inventory cost", stockCost, true)}{row("Less monthly expenses", expenses, true)}{row("Pure profit", profit, false, true)}</div></section>; }
function ExpenseDetails({ expenses }) { return <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 px-6 py-5"><h2 className="font-bold text-slate-800">Monthly expense details</h2><p className="mt-1 text-sm text-slate-500">Only monthly expenses are included in this report.</p></div>{expenses.length ? <div className="overflow-x-auto"><table className="min-w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-6 py-3">Category</th><th className="px-6 py-3">Description</th><th className="px-6 py-3">Date</th><th className="px-6 py-3 text-right">Amount</th></tr></thead><tbody className="divide-y divide-slate-100">{expenses.map((expense, index) => <tr key={expense._id || index}><td className="px-6 py-4 font-medium text-slate-700">{expense.category?.replace(/_/g, " ") || "Expense"}</td><td className="px-6 py-4 text-slate-500">{expense.description || "—"}</td><td className="px-6 py-4 text-slate-500">{expense.date ? new Date(expense.date).toLocaleDateString("en-GB") : "—"}</td><td className="px-6 py-4 text-right font-semibold text-slate-800">PKR {money(expense.amount)}</td></tr>)}</tbody></table></div> : <p className="px-6 py-8 text-center text-sm text-slate-500">No monthly expenses recorded for this month.</p>}</section>; }

export default MonthlyHistory;
