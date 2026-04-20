import { createBrowserRouter, redirect } from "react-router";
import Root from "./components/Root";
import { LoginPage } from "./components/auth/LoginPage";
import { RegisterPage } from "./components/auth/RegisterPage";
import { AppLayout } from "./components/layout/AppLayout";
import { DashboardRouter } from "./components/dashboard/DashboardRouter";
import { AlertHistoryPage } from "./components/pages/AlertHistoryPage";
import { PatientProfilePage } from "./components/pages/PatientProfilePage";
import { DeviceManagementPage } from "./components/pages/DeviceManagementPage";
import { SettingsPage } from "./components/pages/SettingsPage";
import { NotFoundPage } from "./components/pages/NotFoundPage";
import { AdminPatientsPage } from "./components/admin/AdminPatientsPage";
import { AdminDoctorsPage } from "./components/admin/AdminDoctorsPage";
import { AdminSupervisorsPage } from "./components/admin/AdminSupervisorsPage";
import { AdminDevicesPage } from "./components/admin/AdminDevicesPage";
import { AdminAnalyticsPage } from "./components/admin/AdminAnalyticsPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, loader: () => redirect("/login") },
      { path: "login", Component: LoginPage },
      { path: "register", Component: RegisterPage },
      {
        path: "app",
        Component: AppLayout,
        children: [
          { index: true, Component: DashboardRouter },
          { path: "dashboard", Component: DashboardRouter },
          { path: "alerts", Component: AlertHistoryPage },
          { path: "patients/:id", Component: PatientProfilePage },
          { path: "devices", Component: DeviceManagementPage },
          { path: "settings", Component: SettingsPage },
          // Admin routes
          { path: "admin/patients", Component: AdminPatientsPage },
          { path: "admin/doctors", Component: AdminDoctorsPage },
          { path: "admin/supervisors", Component: AdminSupervisorsPage },
          { path: "admin/devices", Component: AdminDevicesPage },
          { path: "admin/analytics", Component: AdminAnalyticsPage },
        ],
      },
      { path: "*", Component: NotFoundPage },
    ],
  },
]);