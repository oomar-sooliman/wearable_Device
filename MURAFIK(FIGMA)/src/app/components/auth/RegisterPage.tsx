import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { Activity, ChevronDown, CheckCircle } from "lucide-react";
import { Role } from "../../data/mockData";

const roleOptions: { value: Role; label: string; desc: string; color: string }[] = [
  { value: "doctor", label: "Doctor", desc: "Monitor patients and manage care", color: "bg-blue-500" },
  { value: "patient", label: "Patient", desc: "View your personal health data", color: "bg-emerald-500" },
  { value: "caregiver", label: "Caregiver / Family", desc: "Monitor assigned patients", color: "bg-violet-500" },
  { value: "admin", label: "Administrator", desc: "Manage system and users", color: "bg-amber-500" },
];

export function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<Role>("patient");
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    login({
      id: selectedRole + "-new",
      name,
      email,
      role: selectedRole,
      avatar: name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase(),
    });
    navigate("/app/dashboard");
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-sky-600 rounded-xl flex items-center justify-center">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <span className="text-slate-800 text-2xl font-bold">MURAFIK</span>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          {/* Steps */}
          <div className="flex items-center gap-2 mb-8">
            {[1, 2].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition ${
                  s < step ? "bg-sky-600 text-white" :
                  s === step ? "bg-sky-600 text-white" :
                  "bg-slate-100 text-slate-400"
                }`}>
                  {s < step ? <CheckCircle className="w-4 h-4" /> : s}
                </div>
                <span className={`text-sm ${s === step ? "text-slate-700 font-medium" : "text-slate-400"}`}>
                  {s === 1 ? "Account Info" : "Select Role"}
                </span>
                {s < 2 && <div className="w-8 h-px bg-slate-200 mx-1" />}
              </div>
            ))}
          </div>

          <h2 className="text-slate-800 text-2xl font-bold mb-1">Create your account</h2>
          <p className="text-slate-500 text-sm mb-6">Join the MURAFIK health monitoring platform</p>

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. John Smith"
                  required
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@murafik.health"
                  required
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  required
                  minLength={8}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                />
              </div>
              <button
                type="button"
                onClick={() => name && email && password.length >= 8 && setStep(2)}
                className="w-full bg-sky-600 hover:bg-sky-700 text-white py-3 rounded-xl font-medium transition"
              >
                Continue
              </button>
            </div>
          )}

          {step === 2 && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-sm text-slate-600 mb-4">Select your role in the MURAFIK platform:</p>
              <div className="space-y-3">
                {roleOptions.map((role) => (
                  <button
                    key={role.value}
                    type="button"
                    onClick={() => setSelectedRole(role.value)}
                    className={`w-full text-left px-4 py-3.5 rounded-xl border-2 transition flex items-center gap-4 ${
                      selectedRole === role.value
                        ? "border-sky-500 bg-sky-50"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className={`w-3 h-3 rounded-full flex-shrink-0 ${role.color}`} />
                    <div className="flex-1">
                      <p className="text-slate-800 font-medium">{role.label}</p>
                      <p className="text-slate-500 text-xs mt-0.5">{role.desc}</p>
                    </div>
                    {selectedRole === role.value && (
                      <CheckCircle className="w-5 h-5 text-sky-600 flex-shrink-0" />
                    )}
                  </button>
                ))}
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl font-medium transition"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-sky-600 hover:bg-sky-700 disabled:bg-sky-400 text-white py-3 rounded-xl font-medium transition flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Creating...
                    </>
                  ) : "Create Account"}
                </button>
              </div>
            </form>
          )}
        </div>

        <p className="text-center text-slate-500 text-sm mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-sky-600 hover:text-sky-700 font-medium transition">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
