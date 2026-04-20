import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router";
import {
  User,
  Mail,
  Phone,
  Bell,
  Shield,
  LogOut,
  ChevronRight,
  Moon,
  Globe,
  HelpCircle,
} from "lucide-react";

export function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const roleColor = {
    doctor: "bg-blue-500",
    patient: "bg-emerald-500",
    caregiver: "bg-violet-500",
    admin: "bg-amber-500",
  }[user?.role || "patient"];

  const roleLabel = {
    doctor: "Doctor",
    patient: "Patient",
    caregiver: "Caregiver",
    admin: "Administrator",
  }[user?.role || "patient"];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-sky-600 to-blue-600 px-5 py-8 text-white">
        <div className="text-center">
          <div className={`w-24 h-24 ${roleColor} rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4 shadow-xl`}>
            {user?.avatar}
          </div>
          <h1 className="text-2xl font-bold mb-1">{user?.name}</h1>
          <p className="text-sky-100 text-base mb-1">{user?.email}</p>
          <span className="inline-block px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm font-semibold">
            {roleLabel}
          </span>
        </div>
      </div>

      <div className="p-5 space-y-4 -mt-4">
        {/* Account Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100">
            <h3 className="text-slate-700 text-sm font-bold uppercase tracking-wide">Account</h3>
          </div>
          <div className="divide-y divide-slate-100">
            <button className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-slate-50 active:bg-slate-100 transition">
              <div className="w-12 h-12 bg-sky-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <User className="w-6 h-6 text-sky-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-800 text-base font-semibold">Personal Information</p>
                <p className="text-slate-500 text-sm">Update your profile details</p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 flex-shrink-0" />
            </button>

            <button className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-slate-50 active:bg-slate-100 transition">
              <div className="w-12 h-12 bg-violet-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Mail className="w-6 h-6 text-violet-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-800 text-base font-semibold">Email & Password</p>
                <p className="text-slate-500 text-sm">Change login credentials</p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 flex-shrink-0" />
            </button>

            <button className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-slate-50 active:bg-slate-100 transition">
              <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Phone className="w-6 h-6 text-emerald-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-800 text-base font-semibold">Emergency Contacts</p>
                <p className="text-slate-500 text-sm">Manage emergency contacts</p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 flex-shrink-0" />
            </button>
          </div>
        </div>

        {/* Preferences */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100">
            <h3 className="text-slate-700 text-sm font-bold uppercase tracking-wide">Preferences</h3>
          </div>
          <div className="divide-y divide-slate-100">
            <button className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-slate-50 active:bg-slate-100 transition">
              <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Bell className="w-6 h-6 text-amber-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-800 text-base font-semibold">Notifications</p>
                <p className="text-slate-500 text-sm">Alert preferences</p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 flex-shrink-0" />
            </button>

            <button className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-slate-50 active:bg-slate-100 transition">
              <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Moon className="w-6 h-6 text-indigo-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-800 text-base font-semibold">Appearance</p>
                <p className="text-slate-500 text-sm">Theme and display settings</p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 flex-shrink-0" />
            </button>

            <button className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-slate-50 active:bg-slate-100 transition">
              <div className="w-12 h-12 bg-pink-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Globe className="w-6 h-6 text-pink-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-800 text-base font-semibold">Language & Region</p>
                <p className="text-slate-500 text-sm">English (US)</p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 flex-shrink-0" />
            </button>
          </div>
        </div>

        {/* Support */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100">
            <h3 className="text-slate-700 text-sm font-bold uppercase tracking-wide">Support</h3>
          </div>
          <div className="divide-y divide-slate-100">
            <button className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-slate-50 active:bg-slate-100 transition">
              <div className="w-12 h-12 bg-cyan-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <HelpCircle className="w-6 h-6 text-cyan-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-800 text-base font-semibold">Help Center</p>
                <p className="text-slate-500 text-sm">FAQs and guides</p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 flex-shrink-0" />
            </button>

            <button className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-slate-50 active:bg-slate-100 transition">
              <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Shield className="w-6 h-6 text-orange-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-800 text-base font-semibold">Privacy & Security</p>
                <p className="text-slate-500 text-sm">Data protection settings</p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 flex-shrink-0" />
            </button>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full bg-white hover:bg-red-50 border-2 border-red-200 rounded-2xl shadow-sm py-5 flex items-center justify-center gap-3 text-red-600 font-bold text-lg transition-colors"
        >
          <LogOut className="w-6 h-6" />
          Sign Out
        </button>

        {/* Version */}
        <div className="text-center py-4">
          <p className="text-slate-400 text-sm">MURAFIK Healthcare v2.0</p>
          <p className="text-slate-400 text-xs mt-1">Build 2026.04.16</p>
        </div>
      </div>
    </div>
  );
}