import { Link } from "react-router-dom";

function NotFound() {
  return (
    <section className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
      <h1 className="text-4xl font-bold text-emerald-800">404</h1>
      <p className="mt-2 text-sm text-slate-600">
        Sorry, the page you are looking for does not exist.
      </p>
      <Link
        to="/dashboard"
        className="mt-5 inline-block rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
      >
        Back to Dashboard
      </Link>
    </section>
  );
}

export default NotFound;