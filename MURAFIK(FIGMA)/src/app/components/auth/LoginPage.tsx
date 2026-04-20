import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { demoAccounts } from "../../data/mockData";
import { Activity, Eye, EyeOff, Heart } from "lucide-react";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    await new Promise((r) => setTimeout(r, 800));

    const account = demoAccounts.find(
      (a) => a.email === email && a.password === password
    );

    if (account) {
      login({
        id: account.role + "-1",
        name: account.name,
        email: account.email,
        role: account.role,
        avatar: account.name.split(" ").map((n) => n[0]).join("").slice(0, 2),
      });
      navigate("/app/dashboard");
    } else {
      setError("Invalid credentials. Use a demo account below.");
    }
    setLoading(false);
  };

  const fillDemo = (email: string, password: string) => {
    setEmail(email);
    setPassword(password);
    setError("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-sky-600 to-blue-600 px-6 py-8 text-center">
        <div className="flex items-center justify-center gap-3 mb-3">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
            <Heart className="w-8 h-8 text-white" />
          </div>
          <span className="text-white text-3xl font-bold tracking-tight">MURAFIK</span>
        </div>
        <p className="text-sky-100 text-sm">Smart Healthcare Monitoring</p>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-6 py-8">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <h1 className="text-slate-800 text-2xl font-bold mb-2">Welcome Back</h1>
            <p className="text-slate-500 text-base">Sign in to monitor your patients</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-base font-semibold text-slate-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@murafik.health"
                required
                className="w-full px-4 py-4 bg-white border-2 border-slate-200 rounded-2xl text-base text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
              />
            </div>

            <div>
              <label className="block text-base font-semibold text-slate-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-4 bg-white border-2 border-slate-200 rounded-2xl text-base text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition pr-14"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                >
                  {showPassword ? <EyeOff className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 text-red-600 text-base font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-sky-600 hover:bg-sky-700 disabled:bg-sky-400 text-white py-4 rounded-2xl font-semibold text-lg transition flex items-center justify-center gap-2 shadow-lg shadow-sky-200"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-slate-500 text-sm font-semibold">QUICK LOGIN</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => fillDemo(acc.email, acc.password)}
                  className="text-left px-4 py-4 bg-white hover:bg-sky-50 border-2 border-slate-200 hover:border-sky-300 rounded-2xl transition shadow-sm"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-3 h-3 rounded-full flex-shrink-0 ${
                      acc.role === "doctor" ? "bg-blue-500" :
                      acc.role === "patient" ? "bg-emerald-500" :
                      acc.role === "caregiver" ? "bg-violet-500" :
                      "bg-amber-500"
                    }`} />
                    <span className="text-slate-800 text-base font-bold capitalize">
                      {acc.role}
                    </span>
                  </div>
                  <p className="text-slate-500 text-xs truncate">{acc.name}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}