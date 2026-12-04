import React, { useEffect, useMemo, useState } from "react";
import { AiFillDelete } from "react-icons/ai";
import { FaEdit } from "react-icons/fa";

function CustomTable({
  rows = [],
  columns = [],
  onClick,
  onClickDelete,
  updateCommissionStatus,
}) {
  const rowsPerPage = 5;
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(rows.length / rowsPerPage));

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const currentRows = useMemo(() => {
    const firstRow = (currentPage - 1) * rowsPerPage;
    return rows.slice(firstRow, firstRow + rowsPerPage);
  }, [currentPage, rows]);

  const firstRecord = rows.length ? (currentPage - 1) * rowsPerPage + 1 : 0;
  const lastRecord = Math.min(currentPage * rowsPerPage, rows.length);

  return (
    <section className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              {columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="whitespace-nowrap px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500"
                >
                  {column.replace(/_/g, " ")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {currentRows.length ? (
              currentRows.map((row, rowIndex) => (
                <tr key={row.Id || row._id || rowIndex} className="transition-colors hover:bg-slate-50/80">
                  {columns.map((column) => (
                    <td key={column} className="whitespace-nowrap px-5 py-4 font-medium text-slate-600">
                      <CellValue
                        column={column}
                        row={row}
                        onEdit={onClick}
                        onDelete={onClickDelete}
                        onStatusChange={updateCommissionStatus}
                      />
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length || 1} className="px-5 py-12 text-center">
                  <p className="font-semibold text-slate-700">No records found</p>
                  <p className="mt-1 text-sm text-slate-500">New records will appear here when they are added.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <footer className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          Showing <span className="font-semibold text-slate-700">{firstRecord}-{lastRecord}</span> of {" "}
          <span className="font-semibold text-slate-700">{rows.length}</span> records
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((page) => page - 1)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-400 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Previous
          </button>
          <span className="text-sm font-semibold text-slate-600">Page {currentPage} of {totalPages}</span>
          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((page) => page + 1)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-400 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Next
          </button>
        </div>
      </footer>
    </section>
  );
}

function CellValue({ column, row, onEdit, onDelete, onStatusChange }) {
  if (column === "Actions") {
    return (
      <div className="flex items-center gap-2">
        {onEdit && <button type="button" onClick={() => onEdit(row)} title="Edit record" className="rounded-lg bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"><FaEdit /></button>}
        {onDelete && <button type="button" onClick={() => onDelete(row)} title="Delete record" className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100"><AiFillDelete /></button>}
        {!onEdit && !onDelete && <span className="text-slate-400">—</span>}
      </div>
    );
  }

  if (column === "Product_Image") {
    return row?.Product_Image ? <img src={row.Product_Image} alt="Product" className="h-11 w-11 rounded-lg border border-slate-200 object-cover" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : <span className="text-slate-400">No image</span>;
  }

  if (column === "Product_Quantity") {
    const quantity = Number(row[column]) || 0;
    return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${quantity < 2 ? "bg-red-50 text-red-600" : quantity < 6 ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>{quantity < 2 ? `Low stock: ${quantity}` : `${quantity} in stock`}</span>;
  }

  if (column === "Id") return `#${String(row[column] || "").slice(0, 8).toUpperCase()}`;

  if (column === "Status") {
    const paid = row[column] === "Paid";
    return <button type="button" disabled={!onStatusChange} onClick={() => onStatusChange?.(row)} className={`rounded-full px-3 py-1 text-xs font-bold ${paid ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-blue-700"} ${onStatusChange ? "cursor-pointer" : "cursor-default"}`}>{row[column] || "Pending"}</button>;
  }

  return row[column] ?? "—";
}

export default CustomTable;
