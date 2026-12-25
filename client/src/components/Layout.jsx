import Navbar from "./Navbar.jsx";

/**
 * Shared mobile-first page layout wrapping the Navbar and main content area.
 */
function Layout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-8">
        {children}
      </main>
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        Bill Samjho — Apna bijli ka bill asaan alfaaz mein samjhein
      </footer>
    </div>
  );
}

export default Layout;
