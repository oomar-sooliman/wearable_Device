import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../features/auth/auth_service.dart';
import '../../../models/user_model.dart';
import '../doctor/doctor_dashboard.dart';
import '../patient/patient_dashboard.dart';
import '../supervisor/supervisor_dashboard.dart';
import '../admin/admin_dashboard.dart';
import '../admin/patients_management.dart';
import '../../layout/sidebar_layout.dart';
import '../../layout/mobile_layout.dart';

class MainScreen extends StatefulWidget {
  final AuthService auth;
  const MainScreen({super.key, required this.auth});

  @override
  State<MainScreen> createState() => _MainScreenState();
}

class _MainScreenState extends State<MainScreen> {
  int _selectedIndex = 0;

  @override
  Widget build(BuildContext context) {
    final user = widget.auth.currentUser;

    if (user == null) {
      return const Scaffold(body: Center(child: Text("Session Error: No User Found")));
    }

    final String role = (user.role ?? 'patient').toLowerCase();

    // 1. ADMIN - Always uses SidebarLayout
    if (role == 'admin') {
      return SidebarLayout(
        userName: user.username,
        selectedIndex: _selectedIndex,
        onItemTapped: (index) => setState(() => _selectedIndex = index),
        onLogout: () => widget.auth.logout(),
        body: IndexedStack(
          index: _selectedIndex,
          children: [
            const AdminDashboard(),
            const PatientsManagement(),
            _buildPlaceholder("Doctors Management"),
            _buildPlaceholder("Supervisors Management"),
            _buildPlaceholder("Devices Inventory"),
            _buildPlaceholder("System Analytics"),
            _buildPlaceholder("System Settings"),
          ],
        ),
      );
    }

    // 2. DOCTOR - High-end Dashboard
    if (role == 'doctor') {
      return MobileLayout(
        body: const DoctorDashboard(),
        selectedIndex: _selectedIndex,
        onItemTapped: (index) => setState(() => _selectedIndex = index),
      );
    }

    // 3. PATIENT - Personal Health Focus
    if (role == 'patient') {
      return MobileLayout(
        body: const PatientDashboard(),
        selectedIndex: _selectedIndex,
        onItemTapped: (index) => setState(() => _selectedIndex = index),
      );
    }

    // 4. SUPERVISOR (Caregiver)
    if (role == 'supervisor' || role == 'caregiver') {
      return MobileLayout(
        body: const SupervisorDashboard(),
        selectedIndex: _selectedIndex,
        onItemTapped: (index) => setState(() => _selectedIndex = index),
      );
    }

    // Fallback
    return Scaffold(
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.error_outline_rounded, size: 64, color: Colors.orange),
            const SizedBox(height: 16),
            Text("Unknown User Role: $role", style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 16),
            ElevatedButton(onPressed: () => widget.auth.logout(), child: const Text("Sign Out")),
          ],
        ),
      ),
    );
  }

  Widget _buildPlaceholder(String title) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.construction_rounded, size: 48, color: Colors.grey.shade400),
            const SizedBox(height: 16),
            Text(title, style: TextStyle(color: Colors.grey.shade600, fontSize: 20, fontWeight: FontWeight.bold)),
            const Text("Module implementation in progress", style: TextStyle(color: Colors.grey)),
          ],
        ),
      ),
    );
  }
}
