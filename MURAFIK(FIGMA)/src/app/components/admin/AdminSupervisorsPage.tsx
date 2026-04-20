import { useState } from "react";
import { mockSupervisors } from "../../data/mockData";
import { Plus, Search, Edit2, Trash2 } from "lucide-react";

export function AdminSupervisorsPage() {
  const [supervisors] = useState(mockSupervisors);
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = supervisors.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-slate-800 text-2xl font-bold">Supervisor Management</h1>
          <p className="text-slate-500 text-sm mt-0.5">Manage all supervisors in the system</p>
        </div>
        <button className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-semibold transition shadow-sm">
          <Plus className="w-5 h-5" />
          Add Supervisor
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search supervisors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase">Supervisor</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase">Department</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase">Assigned Doctors</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase">Status</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase">Join Date</th>
              <th className="px-6 py-4 text-right text-xs font-semibold text-slate-600 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((supervisor) => (
              <tr key={supervisor.id} className="hover:bg-slate-50 transition">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-violet-500 rounded-lg flex items-center justify-center text-white font-bold">
                      {supervisor.avatar}
                    </div>
                    <div>
                      <p className="text-slate-800 font-semibold">{supervisor.name}</p>
                      <p className="text-slate-500 text-sm">{supervisor.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-700">{supervisor.department}</td>
                <td className="px-6 py-4 text-slate-700">{supervisor.assignedDoctors.length} doctors</td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    supervisor.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"
                  }`}>
                    {supervisor.status.toUpperCase()}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-700">{new Date(supervisor.joinDate).toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button className="p-2 text-violet-600 hover:bg-violet-50 rounded-lg transition">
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
