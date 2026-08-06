import React, { useEffect, useMemo, useState } from "react";
import {
  useGetAccessoriesBillByDateQuery,
  useGetCarWashBillByDateQuery,
  useGetDetailingBillByDateQuery,
  useGetExpensesByDateQuery,
  useGetoilShopBillByDateQuery,
} from "../../../features/Api";
import {
  FiCalendar,
  FiDollarSign,
  FiPackage,
  FiScissors,
  FiTrendingUp,
  FiTruck,
  FiCreditCard,
} from "react-icons/fi";

const money = (amount) =>
  new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(
    Number(amount) || 0
  );

const getTotals = (records, field) =>
  (Array.isArray(records) ? records : []).reduce(
    (totals, item) => ({
      amount: totals.amount + (Number(item?.[field]) || 0),
      commission: totals.commission + (Number(item?.commission) || 0),
    }),
    { amount: 0, commission: 0 }
  );

const getProductCost = (records) =>
  (Array.isArray(records) ? records : []).reduce(
    (total, item) =>
      total + (Number(item?.productId?.cost) || 0) * (Number(item?.quantitySold) || 1),
    0
  );

function DailyHistory() {
  const [selectedDate, setSelectedDate] = useState("");
  const { data: detailing = [] } = useGetDetailingBillByDateQuery(selectedDate);
  const { data: carWash = [] } = useGetCarWashBillByDateQuery(selectedDate);
  const { data: oilShop = [] } = useGetoilShopBillByDateQuery(selectedDate);
  const { data: accessories = [] } = useGetAccessoriesBillByDateQuery(selectedDate);
  const { data: expenses = [] } = useGetExpensesByDateQuery(selectedDate);

  useEffect(() => {
    if (!selectedDate) setSelectedDate(new Date().toISOString().slice(0, 10));
  }, [selectedDate]);

  const report = useMemo(() => {
    const carWashTotals = getTotals(carWash, "bill");
    const detailingTotals = getTotals(detailing, "detailingBill");
    const oilTotals = getTotals(oilShop, "sellingPrice");
    const accessoryTotals = getTotals(accessories, "sellingPrice");
    const expenseTotals = getTotals(expenses, "amount");
    const oilCost = getProductCost(oilShop);
    const accessoryCost = getProductCost(accessories);
    const totalSales = carWashTotals.amount + detailingTotals.amount + oilTotals.amount + accessoryTotals.amount;
    const deductions = carWashTotals.commission + detailingTotals.commission + oilCost + accessoryCost + expenseTotals.amount;

    return {
      totalSales,
      deductions,
      pureProfit: totalSales - deductions,
      expenseTotal: expenseTotals.amount,
      commissionTotal: carWashTotals.commission + detailingTotals.commission,
      stockCostTotal: oilCost + accessoryCost,
      cards: [
        { title: "Car Wash", amount: carWashTotals.amount, deduction: carWashTotals.commission, deductionLabel: "Commission", icon: FiTruck, tone: "blue" },
        { title: "Detailing", amount: detailingTotals.amount, deduction: detailingTotals.commission, deductionLabel: "Commission", icon: FiScissors, tone: "violet" },
        { title: "Oil Shop", amount: oilTotals.amount, deduction: oilCost, deductionLabel: "Stock cost", icon: FiPackage, tone: "amber" },
        { title: "Accessories", amount: accessoryTotals.amount, deduction: accessoryCost, deductionLabel: "Stock cost", icon: FiPackage, tone: "cyan" },
      ],
    };
  }, [accessories, carWash, detailing, expenses, oilShop]);

  const displayDate = selectedDate
    ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-PK", { day: "numeric", month: "long", year: "numeric" })
    : "Select date";

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <section className="mx-auto max-w-7xl space-y-6">
        <header className="rounded-2xl bg-gradient-to-r from-slate-900 to-slate-700 px-6 py-7 text-white shadow-lg sm:flex sm:items-center sm:justify-between">
          <div><p className="text-sm font-medium text-slate-300">Business performance</p><h1 className="mt-1 text-2xl font-bold sm:text-3xl">Daily sales report</h1><p className="mt-2 text-sm text-slate-300">A clear view of sales, operating deductions and pure profit.</p></div>
          <label className="mt-5 flex w-full items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-medium sm:mt-0 sm:w-auto">
            <FiCalendar className="text-lg" /><span>{displayDate}</span>
            <input aria-label="Select report date" type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} className="w-5 cursor-pointer bg-transparent text-transparent outline-none" />
          </label>
        </header>

        <div className="grid gap-4 md:grid-cols-3">
          <SummaryCard label="Total sales" value={report.totalSales} icon={FiDollarSign} tone="blue" />
          <SummaryCard label="Total deductions" value={report.deductions} icon={FiCreditCard} tone="amber" />
          <SummaryCard label="Pure profit" value={report.pureProfit} icon={FiTrendingUp} tone={report.pureProfit >= 0 ? "green" : "red"} />
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-5"><h2 className="font-bold text-slate-800">Sales breakdown</h2><p className="mt-1 text-sm text-slate-500">Revenue generated by each department.</p></div>
          <div className="grid divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4">
            {report.cards.map(({ title, amount, deduction, deductionLabel, icon: Icon, tone }) => <DepartmentCard key={title} title={title} amount={amount} deduction={deduction} deductionLabel={deductionLabel} icon={Icon} tone={tone} />)}
          </div>
        </section>

        <CalculationBreakdown
          sales={report.totalSales}
          commission={report.commissionTotal}
          stockCost={report.stockCostTotal}
          expenseLabel="Daily expenses"
          expenses={report.expenseTotal}
          profit={report.pureProfit}
        />

        <ExpenseDetails title="Daily expense details" expenses={expenses} emptyText="No daily expenses recorded for this date." />

        <section className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5 sm:flex sm:items-center sm:justify-between">
          <div><p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">Pure profit</p><p className="mt-1 text-sm text-emerald-900">Total sales less commission, inventory cost and daily expenses (PKR {money(report.expenseTotal)}).</p></div>
          <p className="mt-3 text-2xl font-bold text-emerald-700 sm:mt-0">PKR {money(report.pureProfit)}</p>
        </section>
      </section>
    </main>
  );
}

function SummaryCard({ label, value, icon: Icon, tone }) { const styles = { blue: "bg-blue-50 text-blue-600", amber: "bg-amber-50 text-amber-600", green: "bg-emerald-50 text-emerald-600", red: "bg-red-50 text-red-600" }; return <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-start justify-between"><p className="text-sm font-medium text-slate-500">{label}</p><span className={`rounded-xl p-2.5 ${styles[tone]}`}><Icon /></span></div><p className="mt-5 text-2xl font-bold text-slate-900">PKR {money(value)}</p></article>; }
function DepartmentCard({ title, amount, deduction, deductionLabel, icon: Icon, tone }) { const styles = { blue: "bg-blue-50 text-blue-600", violet: "bg-violet-50 text-violet-600", amber: "bg-amber-50 text-amber-600", cyan: "bg-cyan-50 text-cyan-600" }; return <article className="p-5"><span className={`inline-flex rounded-xl p-2.5 ${styles[tone]}`}><Icon /></span><p className="mt-4 text-sm font-semibold text-slate-700">{title}</p><p className="mt-1 text-xl font-bold text-slate-900">PKR {money(amount)}</p><p className="mt-3 text-xs text-slate-500">{deductionLabel}: <span className="font-semibold text-slate-700">PKR {money(deduction)}</span></p><div className="mt-3 h-1.5 rounded-full bg-slate-100"><div className={`h-full rounded-full ${tone === "amber" ? "bg-amber-400" : tone === "violet" ? "bg-violet-400" : tone === "cyan" ? "bg-cyan-400" : "bg-blue-400"}`} style={{ width: `${amount ? Math.max(8, ((amount - deduction) / amount) * 100) : 0}%` }} /></div></article>; }
function CalculationBreakdown({ sales, commission, stockCost, expenseLabel, expenses, profit }) { return <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="font-bold text-slate-800">Profit calculation</h2><p className="mt-1 text-sm text-slate-500">Every amount used to calculate pure profit.</p><div className="mt-5 space-y-3 text-sm"><CalculationRow label="Gross sales" amount={sales} /><CalculationRow label="Less employee commission" amount={commission} negative /><CalculationRow label="Less inventory cost" amount={stockCost} negative /><CalculationRow label={expenseLabel} amount={expenses} negative /><CalculationRow label="Pure profit" amount={profit} strong /></div></section>; }
function CalculationRow({ label, amount, negative, strong }) { return <div className={`flex items-center justify-between border-t border-slate-100 pt-3 ${strong ? "text-base font-bold text-emerald-700" : "text-slate-600"}`}><span>{label}</span><span>{negative ? "− " : ""}PKR {money(amount)}</span></div>; }
function ExpenseDetails({ title, expenses, emptyText }) { return <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 px-6 py-5"><h2 className="font-bold text-slate-800">{title}</h2><p className="mt-1 text-sm text-slate-500">Check every expense included in this report.</p></div>{expenses.length ? <div className="overflow-x-auto"><table className="min-w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-6 py-3">Category</th><th className="px-6 py-3">Description</th><th className="px-6 py-3">Date</th><th className="px-6 py-3 text-right">Amount</th></tr></thead><tbody className="divide-y divide-slate-100">{expenses.map((expense, index) => <tr key={expense._id || index}><td className="px-6 py-4 font-medium text-slate-700">{expense.category?.replace(/_/g, " ") || "Expense"}</td><td className="px-6 py-4 text-slate-500">{expense.description || "—"}</td><td className="px-6 py-4 text-slate-500">{expense.date ? new Date(expense.date).toLocaleDateString("en-GB") : "—"}</td><td className="px-6 py-4 text-right font-semibold text-slate-800">PKR {money(expense.amount)}</td></tr>)}</tbody></table></div> : <p className="px-6 py-8 text-center text-sm text-slate-500">{emptyText}</p>}</section>; }

export default DailyHistory;
