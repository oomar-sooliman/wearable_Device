import { BarChart3, TrendingUp, Users, Activity } from "lucide-react";
import { mockPatients, mockAlerts, mockDevices } from "../../data/mockData";

export function AdminAnalyticsPage() {
  const totalAlerts = mockAlerts.length;
  const criticalAlerts = mockAlerts.filter((a) => a.severity === "critical").length;
  const avgResponseTime = "2.3 min";
  const systemUptime = "99.8%";

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-slate-800 text-2xl font-bold">Analytics & Reports</h1>
        <p className="text-slate-500 text-sm mt-0.5">System performance and insights</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-sky-500 to-blue-600 rounded-2xl p-6 text-white">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sky-100 text-sm">Total Patients</p>
              <p className="text-3xl font-bold">{mockPatients.length}</p>
            </div>
          </div>
          <p className="text-sky-100 text-xs">+12% from last month</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl p-6 text-white">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <p className="text-emerald-100 text-sm">Active Devices</p>
              <p className="text-3xl font-bold">{mockDevices.filter(d => d.status === "online").length}</p>
            </div>
          </div>
          <p className="text-emerald-100 text-xs">Uptime: {systemUptime}</p>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-amber-100 text-sm">Total Alerts</p>
              <p className="text-3xl font-bold">{totalAlerts}</p>
            </div>
          </div>
          <p className="text-amber-100 text-xs">{criticalAlerts} critical</p>
        </div>

        <div className="bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl p-6 text-white">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="text-violet-100 text-sm">Avg Response</p>
              <p className="text-3xl font-bold">{avgResponseTime}</p>
            </div>
          </div>
          <p className="text-violet-100 text-xs">-15% improvement</p>
        </div>
      </div>

      {/* Charts Placeholder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-slate-800 text-lg font-bold mb-4">Alert Distribution</h3>
          <div className="h-64 flex items-center justify-center bg-slate-50 rounded-xl">
            <p className="text-slate-400">Chart visualization coming soon</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-slate-800 text-lg font-bold mb-4">Patient Trends</h3>
          <div className="h-64 flex items-center justify-center bg-slate-50 rounded-xl">
            <p className="text-slate-400">Chart visualization coming soon</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <h3 className="text-slate-800 text-lg font-bold mb-4">System Performance (24h)</h3>
        <div className="h-80 flex items-center justify-center bg-slate-50 rounded-xl">
          <p className="text-slate-400">Timeline chart coming soon</p>
        </div>
      </div>
    </div>
  );
}
