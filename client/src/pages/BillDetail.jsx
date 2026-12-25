import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios.js";

function BillDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [bill, setBill] = useState(null);
  const [fileUrl, setFileUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activeUrl = "";

    const loadBillAndFile = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get(`/bills/${id}`);
        setBill(res.data.bill);

        // Fetch protected file with auth token as blob
        const fileRes = await api.get(`/bills/${id}/file`, {
          responseType: "blob",
        });
        activeUrl = URL.createObjectURL(fileRes.data);
        setFileUrl(activeUrl);
      } catch (err) {
        setError(err.response?.data?.message || "Bill not found.");
      } finally {
        setLoading(false);
      }
    };

    loadBillAndFile();

    return () => {
      if (activeUrl) URL.revokeObjectURL(activeUrl);
    };
  }, [id]);

  const handleDelete = async () => {
    if (!bill) return;
    const confirmed = window.confirm(
      `Are you sure you want to delete "${bill.originalFileName}"?`
    );
    if (!confirmed) return;

    try {
      await api.delete(`/bills/${bill.id}`);
      navigate("/bills");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete bill.");
    }
  };

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Loading bill...
      </div>
    );
  }

  if (error || !bill) {
    return (
      <section className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <p className="text-sm text-red-600">{error || "Bill not found."}</p>
        <Link
          to="/bills"
          className="mt-4 inline-block rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
        >
          Back to My Bills
        </Link>
      </section>
    );
  }

  const isImage = bill.mimeType?.startsWith("image/");

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold text-slate-900">
            {bill.originalFileName}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Status: <span className="font-semibold capitalize">{bill.status}</span>
            {" • "}
            Uploaded on {new Date(bill.createdAt).toLocaleString("en-PK")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/bills"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Back to List
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="mt-5 rounded-xl bg-slate-50 p-4">
        {fileUrl ? (
          isImage ? (
            <img
              src={fileUrl}
              alt={bill.originalFileName}
              className="mx-auto max-h-[520px] rounded-lg border border-slate-200 object-contain"
            />
          ) : (
            <div className="text-center">
              <p className="text-sm text-slate-700">PDF bill file is ready.</p>
              <a
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
              >
                Open PDF
              </a>
            </div>
          )
        ) : (
          <p className="text-center text-sm text-slate-500">
            Preview unavailable.
          </p>
        )}
      </div>

      <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800">
        Bill uploaded safely. AI extraction, tariff calculation, and breakdown will appear here in upcoming phases.
      </p>
    </section>
  );
}

export default BillDetail;