import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios.js";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

function Upload() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  // Revoke object URL when file changes or component unmounts
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const validateAndSelectFile = (file) => {
    setError("");
    setProgress(0);

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setSelectedFile(null);
      setPreviewUrl("");
      return setError(
        "Invalid file type. Please choose a JPEG, PNG, WEBP, or PDF file."
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      setSelectedFile(null);
      setPreviewUrl("");
      return setError("File is too large. Maximum allowed size is 8 MB.");
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);

    setSelectedFile(file);
    if (file.type.startsWith("image/")) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl("");
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    validateAndSelectFile(file);
    e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    validateAndSelectFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      return setError("Please choose a bill file first.");
    }

    const formData = new FormData();
    formData.append("bill", selectedFile);

    setUploading(true);
    setError("");
    setProgress(0);

    try {
      const res = await api.post("/bills", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percent = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setProgress(percent);
          }
        },
      });

      navigate(`/bills/${res.data.bill.id}`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Upload failed. Please try again."
      );
      setProgress(0);
    } finally {
      setUploading(false);
    }
  };

  const clearSelection = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl("");
    setError("");
    setProgress(0);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <section className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Upload Bill</h1>
      <p className="mt-1 text-sm text-slate-600">
        Upload your K-Electric bill image (JPG, PNG, WEBP) or PDF (max 8 MB).
      </p>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Drag and drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`mt-5 flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
          isDragging
            ? "border-emerald-600 bg-emerald-50"
            : "border-slate-300 bg-slate-50"
        }`}
      >
        <p className="text-sm font-medium text-slate-700">
          Drag and drop your bill here
        </p>
        <p className="mt-1 text-xs text-slate-500">
          JPEG, PNG, WEBP, or PDF — up to 8 MB
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            Choose File
          </button>

          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            disabled={uploading}
            className="rounded-lg border border-emerald-700 px-4 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-50 disabled:opacity-60 sm:hidden"
          >
            Open Camera
          </button>
        </div>

        {/* Standard file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Mobile camera capture input */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Preview section */}
      {selectedFile && (
        <div className="mt-5 rounded-xl border border-slate-200 p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">
                {selectedFile.name}
              </p>
              <p className="text-xs text-slate-500">
                {formatSize(selectedFile.size)}
              </p>
            </div>
            <button
              type="button"
              onClick={clearSelection}
              disabled={uploading}
              className="text-xs font-medium text-red-600 hover:underline disabled:opacity-50"
            >
              Remove
            </button>
          </div>

          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Bill preview"
              className="mt-4 max-h-80 w-full rounded-lg border border-slate-200 object-contain"
            />
          ) : (
            <div className="mt-4 rounded-lg bg-slate-100 p-4 text-center text-sm text-slate-600">
              PDF document selected and ready to upload.
            </div>
          )}

          {/* Upload progress bar */}
          {uploading && (
            <div className="mt-4">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full bg-emerald-700 transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleUpload}
            disabled={uploading}
            className="mt-4 w-full rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {uploading ? `Uploading (${progress}%)...` : "Upload Bill"}
          </button>
        </div>
      )}
    </section>
  );
}

export default Upload;