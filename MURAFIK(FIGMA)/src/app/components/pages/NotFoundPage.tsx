import { Link } from "react-router";
import { Activity, ArrowLeft, Search } from "lucide-react";

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex flex-col items-center justify-center px-6 text-center">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-12">
        <div className="w-10 h-10 bg-sky-600 rounded-xl flex items-center justify-center">
          <Activity className="w-6 h-6 text-white" />
        </div>
        <span className="text-slate-800 text-2xl font-bold">MURAFIK</span>
      </div>

      {/* 404 */}
      <div className="relative mb-8">
        <p className="text-slate-100 font-bold" style={{ fontSize: "10rem", lineHeight: 1 }}>404</p>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-6">
            <Search className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-slate-600 font-semibold">Page Not Found</p>
          </div>
        </div>
      </div>

      <h1 className="text-slate-800 text-3xl font-bold mb-3">Oops! Page not found</h1>
      <p className="text-slate-500 max-w-md mb-8">
        The page you're looking for doesn't exist or has been moved.
        Please navigate back to the dashboard.
      </p>

      <div className="flex gap-3">
        <Link
          to="/app/dashboard"
          className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-6 py-3 rounded-xl font-medium transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
        <Link
          to="/login"
          className="flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-6 py-3 rounded-xl font-medium transition"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
}
