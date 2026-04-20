import { Outlet, useNavigate, useLocation, Link } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { useEffect, useState } from "react";
import {
  Activity,
  Home,
  Bell,
  User,
  AlertTriangle,
  X,
  LayoutDashboard,
  Users,
  UserCog,
  Stethoscope,
  Cpu,
  BarChart3,
  Menu,
  LogOut,
} from "lucide-react";
import { mockAlerts } from "../../data/mockData";

export function AppLayout() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showAlertBanner, setShowAlertBanner] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) navigate("/login", { replace: true });
  }, [isAuthenticated, navigate]);

  if (!user) return null;

  const criticalAlerts = mockAlerts.filter((a) => !a.acknowledged && a.severity === "critical");
  const warningAlerts = mockAlerts.filter((a) => !a.acknowledged && a.severity === "warning");
  const unreadAlerts = mockAlerts.filter((a) => !a.acknowledged).length;

  const isAdmin = user.role === "admin";
  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + "/");

  // Admin sidebar navigation items
  const adminNavItems = [
    { path: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/app/admin/patients", label: "Patients", icon: Users },
    { path: "/app/admin/doctors", label: "Doctors", icon: Stethoscope },
    { path: "/app/admin/supervisors", label: "Supervisors", icon: UserCog },
    { path: "/app/admin/devices", label: "Devices", icon: Cpu },
    { path: "/app/admin/analytics", label: "Analytics", icon: BarChart3 },
    { path: "/app/alerts", label: "Alerts", icon: Bell, badge: unreadAlerts },
  ];

  const roleColor = {
    doctor: "bg-blue-500",
    patient: "bg-emerald-500",
    supervisor: "bg-violet-500",
    admin: "bg-amber-500",
  }[user.role];

  // Admin layout with sidebar
  if (isAdmin) {
    return (
      <div className="flex h-screen bg-slate-50">
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/30 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
        >
          {/* Logo */}
          <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100">
            <div className="w-9 h-9 bg-gradient-to-br from-sky-600 to-blue-600 rounded-xl flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-slate-800 font-bold text-lg">MURAFIK</span>
              <p className="text-slate-400 text-xs -mt-0.5">Admin Panel</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {adminNavItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition ${
                    active
                      ? "bg-sky-50 text-sky-700"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon className={`w-5 h-5 ${active ? "text-sky-600" : ""}`} />
                  <span className="text-sm font-medium flex-1">{item.label}</span>
                  {item.badge && item.badge > 0 && (
                    <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full font-bold">
                      {item.badge > 9 ? "9+" : item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* User section */}
          <div className="border-t border-slate-100 p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-10 h-10 ${roleColor} rounded-xl flex items-center justify-center text-white font-bold`}>
                {user.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-800 text-sm font-medium truncate">{user.name}</p>
                <p className="text-slate-400 text-xs">Administrator</p>
              </div>
            </div>
            <button
              onClick={() => { logout(); navigate("/login"); }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-red-600 hover:bg-red-50 transition text-sm font-medium"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main content area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top bar for admin */}
          <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-slate-600 hover:text-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex-1" />
            <Link to="/app/settings" className="text-slate-600 hover:text-slate-800">
              <User className="w-5 h-5" />
            </Link>
          </header>

          {/* Alert Banner */}
          {showAlertBanner && criticalAlerts.length > 0 && (
            <div className="bg-red-600 text-white px-6 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 animate-pulse" />
                <div>
                  <p className="font-bold text-sm">CRITICAL ALERT</p>
                  <p className="text-xs opacity-90">
                    {criticalAlerts[0].patientName} - {criticalAlerts[0].message}
                  </p>
                </div>
              </div>
              <button onClick={() => setShowAlertBanner(false)} className="text-white/80 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Page content */}
          <main className="flex-1 overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>
    );
  }

  // Mobile layout for other roles (doctor, supervisor, patient)
  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Fixed Alert Banner */}
      {showAlertBanner && criticalAlerts.length > 0 && (
        <div className="fixed top-0 left-0 right-0 bg-red-600 text-white z-50 shadow-lg">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3 flex-1">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 animate-pulse" />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm">CRITICAL ALERT</p>
                <p className="text-xs opacity-90 truncate">
                  {criticalAlerts[0].patientName} - {criticalAlerts[0].message}
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowAlertBanner(false)}
              className="text-white/80 hover:text-white ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {showAlertBanner && criticalAlerts.length === 0 && warningAlerts.length > 0 && (
        <div className="fixed top-0 left-0 right-0 bg-amber-500 text-white z-50 shadow-lg">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3 flex-1">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm">WARNING</p>
                <p className="text-xs opacity-90 truncate">
                  {warningAlerts[0].patientName} - {warningAlerts[0].message}
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowAlertBanner(false)}
              className="text-white/80 hover:text-white ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className={`flex-1 overflow-y-auto pb-20 ${showAlertBanner && unreadAlerts > 0 ? "pt-16" : "pt-0"}`}>
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-40 safe-area-bottom">
        <div className="grid grid-cols-3 max-w-2xl mx-auto">
          <Link
            to="/app/dashboard"
            className={`flex flex-col items-center justify-center py-3 transition-colors ${
              isActive("/app/dashboard")
                ? "text-sky-600"
                : "text-slate-400 active:text-slate-600"
            }`}
          >
            <Home className={`w-6 h-6 mb-1 ${isActive("/app/dashboard") ? "fill-sky-600" : ""}`} />
            <span className="text-xs font-medium">Home</span>
          </Link>

          <Link
            to="/app/alerts"
            className={`flex flex-col items-center justify-center py-3 transition-colors relative ${
              isActive("/app/alerts")
                ? "text-sky-600"
                : "text-slate-400 active:text-slate-600"
            }`}
          >
            <Bell className={`w-6 h-6 mb-1 ${isActive("/app/alerts") ? "fill-sky-600" : ""}`} />
            <span className="text-xs font-medium">Alerts</span>
            {unreadAlerts > 0 && (
              <span className="absolute top-1 right-1/2 translate-x-3 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {unreadAlerts > 9 ? "9+" : unreadAlerts}
              </span>
            )}
          </Link>

          <Link
            to="/app/settings"
            className={`flex flex-col items-center justify-center py-3 transition-colors ${
              isActive("/app/settings")
                ? "text-sky-600"
                : "text-slate-400 active:text-slate-600"
            }`}
          >
            <User className={`w-6 h-6 mb-1 ${isActive("/app/settings") ? "fill-sky-600" : ""}`} />
            <span className="text-xs font-medium">Profile</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}