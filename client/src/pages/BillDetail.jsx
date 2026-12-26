import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios.js";

const toNullableString = (val) => {
  const trimmed = String(val ?? "").trim();
  return trimmed === "" ? null : trimmed;
};

const toNullableNumber = (val) => {
  if (val === "" || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
};

const formatCurrency = (val) => {
  if (val === null || val === undefined) return "N/A";
  return `Rs. ${Number(val).toLocaleString("en-PK")}`;
};

function BillDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [bill, setBill] = useState(null);
  const [fileUrl, setFileUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  // Edit mode state
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let activeUrl = "";

    const loadBillAndFile = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get(`/bills/${id}`);
        setBill(res.data.bill);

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

  const handleParse = async () => {
    setParsing(true);
    setError("");
    setSaveMessage("");
    setEditing(false);

    try {
      const res = await api.post(`/bills/${id}/parse`);
      setBill(res.data.bill);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to parse bill.");
      // Refresh bill state to reflect "failed" status and errorMessage
      try {
        const refreshRes = await api.get(`/bills/${id}`);
        setBill(refreshRes.data.bill);
      } catch {
        // Keep current error message
      }
    } finally {
      setParsing(false);
    }
  };

  const startEditing = () => {
    if (!bill?.parsedData) return;
    setDraft(JSON.parse(JSON.stringify(bill.parsedData)));
    setSaveMessage("");
    setError("");
    setEditing(true);
  };

  const handleDraftField = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleItemChange = (listKey, index, field, value) => {
    setDraft((prev) => {
      const updated = [...prev[listKey]];
      updated[index] = {
        ...updated[index],
        [field]: field === "amount" ? Number(value) || 0 : value,
      };
      return { ...prev, [listKey]: updated };
    });
  };

  const handleSaveCorrections = async (e) => {
    e.preventDefault();
    if (!draft) return;

    setSaving(true);
    setError("");
    setSaveMessage("");

    const payload = {
      company: draft.company?.trim() || "Unknown",
      customerName: toNullableString(draft.customerName),
      accountNumber: toNullableString(draft.accountNumber),
      billingMonth: toNullableString(draft.billingMonth),
      issueDate: toNullableString(draft.issueDate),
      dueDate: toNullableString(draft.dueDate),
      unitsConsumed: toNullableNumber(draft.unitsConsumed),
      previousReading: toNullableNumber(draft.previousReading),
      currentReading: toNullableNumber(draft.currentReading),
      charges: (draft.charges || []).map((c) => ({
        label: c.label?.trim() || "Charge",
        amount: Number(c.amount) || 0,
      })),
      taxes: (draft.taxes || []).map((t) => ({
        label: t.label?.trim() || "Tax",
        amount: Number(t.amount) || 0,
      })),
      totalAmount: toNullableNumber(draft.totalAmount),
      amountAfterDueDate: toNullableNumber(draft.amountAfterDueDate),
      confidence: draft.confidence || "medium",
      warnings: draft.warnings || [],
    };

    try {
      const res = await api.patch(`/bills/${id}/parsed`, payload);
      setBill(res.data.bill);
      setEditing(false);
      setSaveMessage("Corrections saved successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save corrections.");
    } finally {
      setSaving(false);
    }
  };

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

  if (!bill) {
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
  const parsed = bill.parsedData;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold text-slate-900">
              {bill.originalFileName}
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Status:{" "}
              <span className="font-semibold capitalize">{bill.status}</span>
              {" • "}
              Uploaded on {new Date(bill.createdAt).toLocaleString("en-PK")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleParse}
              disabled={parsing || bill.status === "processing"}
              className="rounded-lg bg-emerald-700 px-4 py-1.5 text-xs font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {parsing || bill.status === "processing"
                ? "Parsing with AI..."
                : parsed
                  ? "Re-parse Bill"
                  : "Parse Bill"}
            </button>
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

        {error && (
          <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {saveMessage && (
          <div className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
            {saveMessage}
          </div>
        )}

        {bill.status === "failed" && bill.errorMessage && !error && (
          <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {bill.errorMessage}
          </div>
        )}

        <div className="mt-5 rounded-xl bg-slate-50 p-4">
          {fileUrl ? (
            isImage ? (
              <img
                src={fileUrl}
                alt={bill.originalFileName}
                className="mx-auto max-h-[420px] rounded-lg border border-slate-200 object-contain"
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
      </section>

      {/* Extracted Data Card */}
      {parsed && !editing && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Extracted Bill Data
              </h2>
              <p className="text-xs text-slate-500">
                Confidence:{" "}
                <span className="font-semibold capitalize">
                  {parsed.confidence}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={startEditing}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Edit Values
            </button>
          </div>

          {parsed.confidence === "low" && (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              The image is not clear enough. Please upload a clearer photo or carefully verify the extracted values below.
            </div>
          )}

          {parsed.warnings?.length > 0 && (
            <div className="mt-4 rounded-lg bg-amber-50 p-3">
              <p className="text-xs font-semibold text-amber-900">Warnings:</p>
              <ul className="mt-1 list-disc pl-5 text-xs text-amber-800">
                {parsed.warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Company</p>
              <p className="text-sm font-semibold text-slate-900">
                {parsed.company || "N/A"}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Billing Month</p>
              <p className="text-sm font-semibold text-slate-900">
                {parsed.billingMonth || "N/A"}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Units Consumed</p>
              <p className="text-sm font-semibold text-slate-900">
                {parsed.unitsConsumed ?? "N/A"}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Customer Name</p>
              <p className="text-sm font-semibold text-slate-900">
                {parsed.customerName || "N/A"}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Account Number</p>
              <p className="text-sm font-semibold text-slate-900">
                {parsed.accountNumber || "N/A"}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Due Date</p>
              <p className="text-sm font-semibold text-slate-900">
                {parsed.dueDate || "N/A"}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Previous Reading</p>
              <p className="text-sm font-semibold text-slate-900">
                {parsed.previousReading ?? "N/A"}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Current Reading</p>
              <p className="text-sm font-semibold text-slate-900">
                {parsed.currentReading ?? "N/A"}
              </p>
            </div>
            <div className="rounded-lg bg-emerald-50 p-3">
              <p className="text-xs text-emerald-700">Total Payable</p>
              <p className="text-base font-bold text-emerald-900">
                {formatCurrency(parsed.totalAmount)}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Charges</h3>
              {parsed.charges?.length > 0 ? (
                <ul className="mt-2 divide-y divide-slate-200 rounded-lg border border-slate-200">
                  {parsed.charges.map((c, idx) => (
                    <li
                      key={idx}
                      className="flex justify-between px-3 py-2 text-sm"
                    >
                      <span className="text-slate-700">{c.label}</span>
                      <span className="font-medium text-slate-900">
                        {formatCurrency(c.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-slate-500">No charges found.</p>
              )}
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Taxes</h3>
              {parsed.taxes?.length > 0 ? (
                <ul className="mt-2 divide-y divide-slate-200 rounded-lg border border-slate-200">
                  {parsed.taxes.map((t, idx) => (
                    <li
                      key={idx}
                      className="flex justify-between px-3 py-2 text-sm"
                    >
                      <span className="text-slate-700">{t.label}</span>
                      <span className="font-medium text-slate-900">
                        {formatCurrency(t.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-slate-500">No taxes found.</p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Edit Mode Form */}
      {editing && draft && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Edit Extracted Values
          </h2>
          <form onSubmit={handleSaveCorrections} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Company
                </label>
                <input
                  type="text"
                  value={draft.company || ""}
                  onChange={(e) => handleDraftField("company", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Billing Month (YYYY-MM)
                </label>
                <input
                  type="text"
                  value={draft.billingMonth || ""}
                  onChange={(e) =>
                    handleDraftField("billingMonth", e.target.value)
                  }
                  placeholder="2026-12"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Units Consumed
                </label>
                <input
                  type="number"
                  value={draft.unitsConsumed ?? ""}
                  onChange={(e) =>
                    handleDraftField("unitsConsumed", e.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Customer Name
                </label>
                <input
                  type="text"
                  value={draft.customerName || ""}
                  onChange={(e) =>
                    handleDraftField("customerName", e.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Account Number
                </label>
                <input
                  type="text"
                  value={draft.accountNumber || ""}
                  onChange={(e) =>
                    handleDraftField("accountNumber", e.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Due Date (YYYY-MM-DD)
                </label>
                <input
                  type="text"
                  value={draft.dueDate || ""}
                  onChange={(e) => handleDraftField("dueDate", e.target.value)}
                  placeholder="2026-12-30"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Total Amount
                </label>
                <input
                  type="number"
                  value={draft.totalAmount ?? ""}
                  onChange={(e) =>
                    handleDraftField("totalAmount", e.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  After Due Date
                </label>
                <input
                  type="number"
                  value={draft.amountAfterDueDate ?? ""}
                  onChange={(e) =>
                    handleDraftField("amountAfterDueDate", e.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            {draft.charges?.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-slate-700">Charges</h3>
                <div className="mt-2 space-y-2">
                  {draft.charges.map((c, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={c.label}
                        onChange={(e) =>
                          handleItemChange("charges", idx, "label", e.target.value)
                        }
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                      />
                      <input
                        type="number"
                        value={c.amount}
                        onChange={(e) =>
                          handleItemChange("charges", idx, "amount", e.target.value)
                        }
                        className="w-32 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {draft.taxes?.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-slate-700">Taxes</h3>
                <div className="mt-2 space-y-2">
                  {draft.taxes.map((t, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={t.label}
                        onChange={(e) =>
                          handleItemChange("taxes", idx, "label", e.target.value)
                        }
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                      />
                      <input
                        type="number"
                        value={t.amount}
                        onChange={(e) =>
                          handleItemChange("taxes", idx, "amount", e.target.value)
                        }
                        className="w-32 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}

export default BillDetail;