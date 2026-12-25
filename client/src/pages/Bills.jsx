import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios.js";

const STATUS_STYLES = {
  uploaded: "bg-blue-50 text-blue-700 border-blue-200",
  processing: "bg-amber-50 text-amber-700 border-amber-200",
  parsed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  failed: "bg-red-50 text-red-700 border-red-200",
};

function Bills() {
  const [bills, setBills] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchBills = useCallback(async (page = 1) => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/bills", { params: { page, limit: 10 } });
      setBills(res.data.bills);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load bills.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBills(1);
  }, [fetchBills]);

  const handleDelete = async (bill) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${bill.originalFileName}"?`
    );
    if (!confirmed) return;

    setDeletingId(bill.id);
    setError("");
    try {
      await api.delete(`/bills/${bill.id}`);
      fetchBills(pagination.page);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete bill.");
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Bills</h1>
          <p className="mt-1 text-sm text-slate-600">
            View and manage your uploaded electricity bills.
          </p>
        </div>
        <Link
          to="/upload"
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
        >
          Upload New Bill
        </Link>
      </div>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-10 text-center text-sm text-slate-500">
          Loading bills...
        </p>
      ) : bills.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-8 text-center">
          <p className="text-sm text-slate-600">No bills uploaded yet.</p>
          <Link
            to="/upload"
            className="mt-3 inline-block text-sm font-medium text-emerald-700 hover:underline"
          >
            Upload your first bill
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-6 divide-y divide-slate-200">
            {bills.map((bill) => (
              <li
                key={bill.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <Link
                    to={`/bills/${bill.id}`}
                    className="block truncate text-sm font-semibold text-slate-900 hover:text-emerald-700 hover:underline"
                  >
                    {bill.originalFileName}
                  </Link>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Uploaded on {formatDate(bill.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
                      STATUS_STYLES[bill.status] || "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {bill.status}
                  </span>

                  <Link
                    to={`/bills/${bill.id}`}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    View
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleDelete(bill)}
                    disabled={deletingId === bill.id}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {deletingId === bill.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {pagination.totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 text-sm">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => fetchBills(pagination.page - 1)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-slate-500">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchBills(pagination.page + 1)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default Bills;