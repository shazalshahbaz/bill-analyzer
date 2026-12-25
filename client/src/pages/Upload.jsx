function Upload() {
  return (
    <section className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Upload Bill</h1>
      <p className="mt-2 text-sm text-slate-600">
        Upload your K-Electric bill image (JPG/PNG) or PDF here to analyze it.
      </p>
      <p className="mt-4 rounded-lg bg-slate-100 p-3 text-xs text-slate-500">
        File upload and AI extraction will be added in upcoming phases.
      </p>
    </section>
  );
}

export default Upload;