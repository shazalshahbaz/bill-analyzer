function Dashboard() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
      <p className="mt-2 text-sm text-slate-600">
        Welcome! Your electricity bills, unit consumption, and savings insights will appear here.
      </p>
      <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800">
        Authentication setup is complete. Full bill breakdown and charts will be added in upcoming phases.
      </p>
    </section>
  );
}

export default Dashboard;