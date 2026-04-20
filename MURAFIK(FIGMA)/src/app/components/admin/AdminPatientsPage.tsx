import { useState } from "react";
import { mockPatients } from "../../data/mockData";
import { Plus, Search, Edit2, Trash2, Filter } from "lucide-react";

export function AdminPatientsPage() {
  const [patients] = useState(mockPatients);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "critical" | "warning" | "normal">("all");

  const filtered = patients.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.condition.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFilter = filterStatus === "all" || p.riskLevel === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-slate-800 text-2xl font-bold">Patient Management</h1>
          <p className="text-slate-500 text-sm mt-0.5">Manage all patients in the system</p>
        </div>
        <button className="flex items-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-semibold transition shadow-sm">
          <Plus className="w-5 h-5" />
          Add Patient
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search patients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <div className="flex gap-2">
            <Filter className="w-5 h-5 text-slate-400 my-auto" />
            {(["all", "critical", "warning", "normal"] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition capitalize ${
                  filterStatus === status
                    ? status === "critical" ? "bg-red-100 text-red-700"
                      : status === "warning" ? "bg-amber-100 text-amber-700"
                      : status === "normal" ? "bg-emerald-100 text-emerald-700"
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

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Patient</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Age/Gender</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Condition</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Doctor</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Room</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Device</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-600 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((patient) => (
                <tr key={patient.id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold ${
                        patient.riskLevel === "critical" ? "bg-red-500" :
                        patient.riskLevel === "warning" ? "bg-amber-500" : "bg-emerald-500"
                      }`}>
                        {patient.avatar}
                      </div>
                      <div>
                        <p className="text-slate-800 font-semibold">{patient.name}</p>
                        <p className="text-slate-500 text-sm">{patient.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-slate-800">{patient.age} years</p>
                    <p className="text-slate-500 text-sm">{patient.gender}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {patient.condition.map((c) => (
                        <span key={c} className="px-2 py-1 bg-sky-100 text-sky-700 text-xs rounded-full">
                          {c}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-700">{patient.doctor}</td>
                  <td className="px-6 py-4 text-slate-700">{patient.room}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      patient.riskLevel === "critical" ? "bg-red-100 text-red-700" :
                      patient.riskLevel === "warning" ? "bg-amber-100 text-amber-700" :
                      "bg-emerald-100 text-emerald-700"
                    }`}>
                      {patient.riskLevel.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${
                        patient.deviceStatus === "connected" ? "bg-emerald-500 animate-pulse" :
                        patient.deviceStatus === "low-battery" ? "bg-amber-500" : "bg-red-500"
                      }`} />
                      <span className="text-slate-700 text-sm">{patient.deviceId}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 text-sky-600 hover:bg-sky-50 rounded-lg transition">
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

      {/* Results count */}
      <div className="text-center text-slate-500 text-sm">
        Showing {filtered.length} of {patients.length} patients
      </div>
    </div>
  );
}
