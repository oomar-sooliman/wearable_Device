import { useState } from "react";
import { mockDevices } from "../../data/mockData";
import { Plus, Search, Edit2, Trash2, Wifi, WifiOff, Wrench } from "lucide-react";

export function AdminDevicesPage() {
  const [devices] = useState(mockDevices);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "online" | "offline" | "maintenance">("all");

  const filtered = devices.filter((d) => {
    const matchesSearch = d.deviceId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.patientName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === "all" || d.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-slate-800 text-2xl font-bold">Device Management</h1>
          <p className="text-slate-500 text-sm mt-0.5">Manage all IoT devices in the system</p>
        </div>
        <button className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold transition shadow-sm">
          <Plus className="w-5 h-5" />
          Register Device
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search devices..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div className="flex gap-2">
            {(["all", "online", "offline", "maintenance"] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition capitalize ${
                  filterStatus === status
                    ? status === "online" ? "bg-emerald-100 text-emerald-700"
                      : status === "offline" ? "bg-red-100 text-red-700"
                      : status === "maintenance" ? "bg-amber-100 text-amber-700"
                      : "bg-sky-100 text-sky-700"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase">Device ID</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase">Patient</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase">Type</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase">Firmware</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase">Battery</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase">Status</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase">Last Ping</th>
              <th className="px-6 py-4 text-right text-xs font-semibold text-slate-600 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((device) => (
              <tr key={device.id} className="hover:bg-slate-50 transition">
                <td className="px-6 py-4">
                  <p className="text-slate-800 font-semibold font-mono">{device.deviceId}</p>
                </td>
                <td className="px-6 py-4 text-slate-700">{device.patientName}</td>
                <td className="px-6 py-4">
                  <p className="text-slate-700 text-sm">{device.type}</p>
                </td>
                <td className="px-6 py-4 text-slate-700 font-mono text-sm">{device.firmware}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-slate-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          device.battery > 50 ? "bg-emerald-500" :
                          device.battery > 20 ? "bg-amber-500" : "bg-red-500"
                        }`}
                        style={{ width: `${device.battery}%` }}
                      />
                    </div>
                    <span className="text-slate-700 text-sm font-medium">{device.battery}%</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {device.status === "online" ? (
                      <Wifi className="w-4 h-4 text-emerald-500" />
                    ) : device.status === "offline" ? (
                      <WifiOff className="w-4 h-4 text-red-500" />
                    ) : (
                      <Wrench className="w-4 h-4 text-amber-500" />
                    )}
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      device.status === "online" ? "bg-emerald-100 text-emerald-700" :
                      device.status === "offline" ? "bg-red-100 text-red-700" :
                      "bg-amber-100 text-amber-700"
                    }`}>
                      {device.status.toUpperCase()}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-700 text-sm">{device.lastPing}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
