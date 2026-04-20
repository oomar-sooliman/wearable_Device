import { useAuth } from "../../context/AuthContext";
import { DoctorDashboard } from "../doctor/DoctorDashboard";
import { PatientDashboard } from "../patient/PatientDashboard";
import { SupervisorDashboard } from "../supervisor/SupervisorDashboard";
import { AdminDashboard } from "../admin/AdminDashboard";

export function DashboardRouter() {
  const { user } = useAuth();

  if (!user) return null;

  switch (user.role) {
    case "doctor":
      return <DoctorDashboard />;
    case "patient":
      return <PatientDashboard />;
    case "supervisor":
      return <SupervisorDashboard />;
    case "admin":
      return <AdminDashboard />;
    default:
      return <div>Unknown role</div>;
  }
}