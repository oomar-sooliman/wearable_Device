import { useState, useEffect } from "react";
import { Link } from "react-router";
import {
  Users,
  Stethoscope,
  UserCog,
  Cpu,
  AlertTriangle,
  Activity,
  TrendingUp,
  TrendingDown,
  Clock,
  Wifi,
  WifiOff,
  ChevronRight,
} from "lucide-react";
import { mockPatients, mockAlerts, mockDevices, mockDoctors, mockSupervisors } from "../../data/mockData";

export function AdminDashboard() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const totalPatients = mockPatients.length;
  const totalDoctors = mockDoctors.length;
  const totalSupervisors = mockSupervisors.length;
  const totalDevices = mockDevices.length;
  
  const criticalAlerts = mockAlerts.filter((a) => !a.acknowledged && a.severity === "critical").length;
  const warningAlerts = mockAlerts.filter((a) => !a.acknowledged && a.severity === "warning").length;
  
  const onlineDevices = mockDevices.filter((d) => d.status === "online").length;
  const offlineDevices = mockDevices.filter((d) => d.status === "offline").length;
  
  const criticalPatients = mockPatients.filter((p) => p.riskLevel === "critical").length;
  const warningPatients = mockPatients.filter((p) => p.riskLevel === "warning").length;
  const stablePatients = mockPatients.filter((p) => p.riskLevel === "normal").length;

  const recentAlerts = mockAlerts.slice(0, 5);

  return (
    <div className="p-6 space-y-6 max-w-screen-2xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-slate-800 text-2xl font-bold">System Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {currentTime.toLocaleDateString("en-US", { 
              weekday: "long", 
              year: "numeric", 
              month: "long", 
              day: "numeric" 
            })} • {currentTime.toLocaleTimeString()}
          </p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-emerald-700 text-sm font-semibold">System Online</span>
        </div>
      </div>

      {/* Alert Overview */}
      {(criticalAlerts > 0 || warningAlerts > 0) && (
        <div className={`rounded-2xl border-2 p-5 ${
          criticalAlerts > 0 
            ? "bg-red-50 border-red-300" 
            : "bg-amber-50 border-amber-300"
        }`}>
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
              criticalAlerts > 0 ? "bg-red-100" : "bg-amber-100"
            }`}>
              <AlertTriangle className={`w-8 h-8 ${
                criticalAlerts > 0 ? "text-red-600 animate-pulse" : "text-amber-600"
              }`} />
            </div>
            <div className="flex-1">
              <h3 className={`font-bold text-lg ${
                criticalAlerts > 0 ? "text-red-800" : "text-amber-800"
              }`}>
                {criticalAlerts > 0 ? "CRITICAL ALERTS ACTIVE" : "WARNING ALERTS"}
              </h3>
              <p className={`text-sm ${
                criticalAlerts > 0 ? "text-red-600" : "text-amber-600"
              }`}>
                {criticalAlerts > 0 
                  ? `${criticalAlerts} critical alert${criticalAlerts > 1 ? "s" : ""} require immediate attention`
                  : `${warningAlerts} warning alert${warningAlerts > 1 ? "s" : ""} need monitoring`
                }
              </p>
            </div>
            <Link
              to="/app/alerts"
              className={`px-6 py-3 rounded-xl font-semibold text-white transition ${
                criticalAlerts > 0
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-amber-600 hover:bg-amber-700"
              }`}
            >
              View Alerts
            </Link>
          </div>
        </div>
      )}

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-sky-100 rounded-2xl flex items-center justify-center">
              <Users className="w-7 h-7 text-sky-600" />
            </div>
            <div className="flex-1">
              <p className="text-slate-500 text-sm font-medium">Total Patients</p>
              <p className="text-slate-800 text-3xl font-bold">{totalPatients}</p>
            </div>
          </div>
          <Link
            to="/app/admin/patients"
            className="mt-4 flex items-center justify-between text-sky-600 hover:text-sky-700 text-sm font-medium"
          >
            Manage Patients <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center">
              <Stethoscope className="w-7 h-7 text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="text-slate-500 text-sm font-medium">Doctors</p>
              <p className="text-slate-800 text-3xl font-bold">{totalDoctors}</p>
            </div>
          </div>
          <Link
            to="/app/admin/doctors"
            className="mt-4 flex items-center justify-between text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            Manage Doctors <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-violet-100 rounded-2xl flex items-center justify-center">
              <UserCog className="w-7 h-7 text-violet-600" />
            </div>
            <div className="flex-1">
              <p className="text-slate-500 text-sm font-medium">Supervisors</p>
              <p className="text-slate-800 text-3xl font-bold">{totalSupervisors}</p>
            </div>
          </div>
          <Link
            to="/app/admin/supervisors"
            className="mt-4 flex items-center justify-between text-violet-600 hover:text-violet-700 text-sm font-medium"
          >
            Manage Supervisors <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center">
              <Cpu className="w-7 h-7 text-emerald-600" />
            </div>
            <div className="flex-1">
              <p className="text-slate-500 text-sm font-medium">Devices</p>
              <p className="text-slate-800 text-3xl font-bold">{totalDevices}</p>
            </div>
          </div>
          <Link
            to="/app/admin/devices"
            className="mt-4 flex items-center justify-between text-emerald-600 hover:text-emerald-700 text-sm font-medium"
          >
            Manage Devices <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient Status Overview */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-slate-800 text-lg font-bold mb-5">Patient Status Overview</h3>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-red-500 rounded-full" />
                <span className="text-red-600 text-xs font-semibold uppercase">Critical</span>
              </div>
              <p className="text-red-700 text-3xl font-bold">{criticalPatients}</p>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-amber-500 rounded-full" />
                <span className="text-amber-600 text-xs font-semibold uppercase">Warning</span>
              </div>
              <p className="text-amber-700 text-3xl font-bold">{warningPatients}</p>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                <span className="text-emerald-600 text-xs font-semibold uppercase">Stable</span>
              </div>
              <p className="text-emerald-700 text-3xl font-bold">{stablePatients}</p>
            </div>
          </div>

          {/* Critical Patients List */}
          {criticalPatients > 0 && (
            <div>
              <h4 className="text-slate-700 text-sm font-bold mb-3 uppercase tracking-wide">Critical Patients</h4>
              <div className="space-y-2">
                {mockPatients
                  .filter((p) => p.riskLevel === "critical")
                  .map((patient) => (
                    <Link
                      key={patient.id}
                      to={`/app/patients/${patient.id}`}
                      className="flex items-center gap-4 p-3 bg-red-50 border border-red-200 rounded-xl hover:border-red-300 transition"
                    >
                      <div className="w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center text-white font-bold">
                        {patient.avatar}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-slate-800 text-sm font-semibold">{patient.name}</p>
                        <p className="text-slate-500 text-xs">
                          {patient.room} • {patient.condition.join(", ")}
                        </p>
                      </div>
                      <div className="flex gap-3 text-xs">
                        <div className="text-right">
                          <p className="text-red-600 font-bold">{patient.vitals.heartRate}</p>
                          <p className="text-slate-400">HR</p>
                        </div>
                        <div className="text-right">
                          <p className="text-red-600 font-bold">{patient.vitals.spo2}%</p>
                          <p className="text-slate-400">SpO2</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </Link>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* System Health */}
        <div className="space-y-6">
          {/* Device Status */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h3 className="text-slate-800 text-lg font-bold mb-4">Device Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-xl">
                <div className="flex items-center gap-2">
                  <Wifi className="w-5 h-5 text-emerald-600" />
                  <span className="text-slate-700 text-sm font-medium">Online</span>
                </div>
                <span className="text-emerald-700 text-xl font-bold">{onlineDevices}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-xl">
                <div className="flex items-center gap-2">
                  <WifiOff className="w-5 h-5 text-red-600" />
                  <span className="text-slate-700 text-sm font-medium">Offline</span>
                </div>
                <span className="text-red-700 text-xl font-bold">{offlineDevices}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-slate-600" />
                  <span className="text-slate-700 text-sm font-medium">Uptime</span>
                </div>
                <span className="text-slate-800 text-sm font-bold">99.8%</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-gradient-to-br from-sky-600 to-blue-600 rounded-2xl p-6 text-white">
            <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <Link
                to="/app/admin/patients"
                className="block w-full bg-white/20 hover:bg-white/30 backdrop-blur-sm py-3 px-4 rounded-xl text-sm font-medium transition"
              >
                + Add Patient
              </Link>
              <Link
                to="/app/admin/doctors"
                className="block w-full bg-white/20 hover:bg-white/30 backdrop-blur-sm py-3 px-4 rounded-xl text-sm font-medium transition"
              >
                + Add Doctor
              </Link>
              <Link
                to="/app/admin/devices"
                className="block w-full bg-white/20 hover:bg-white/30 backdrop-blur-sm py-3 px-4 rounded-xl text-sm font-medium transition"
              >
                + Register Device
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Alerts */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-slate-800 text-lg font-bold">Recent Alerts</h3>
          <Link to="/app/alerts" className="text-sky-600 hover:text-sky-700 text-sm font-medium">
            View All →
          </Link>
        </div>
        <div className="space-y-3">
          {recentAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`flex items-center gap-4 p-4 rounded-xl border-2 ${
                alert.severity === "critical"
                  ? "bg-red-50 border-red-200"
                  : alert.severity === "warning"
                  ? "bg-amber-50 border-amber-200"
                  : "bg-emerald-50 border-emerald-200"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  alert.severity === "critical"
                    ? "bg-red-100"
                    : alert.severity === "warning"
                    ? "bg-amber-100"
                    : "bg-emerald-100"
                }`}
              >
                <AlertTriangle
                  className={`w-5 h-5 ${
                    alert.severity === "critical"
                      ? "text-red-600"
                      : alert.severity === "warning"
                      ? "text-amber-600"
                      : "text-emerald-600"
                  }`}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      alert.severity === "critical"
                        ? "bg-red-200 text-red-700"
                        : alert.severity === "warning"
                        ? "bg-amber-200 text-amber-700"
                        : "bg-emerald-200 text-emerald-700"
                    }`}
                  >
                    {alert.severity.toUpperCase()}
                  </span>
                  <span className="text-slate-800 text-sm font-semibold">{alert.patientName}</span>
                  <span className="text-slate-400 text-xs">• {alert.type}</span>
                </div>
                <p className="text-slate-600 text-sm">{alert.message}</p>
              </div>
              <div className="flex items-center gap-1 text-slate-400 text-xs">
                <Clock className="w-3.5 h-3.5" />
                {new Date(alert.timestamp).toLocaleTimeString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}