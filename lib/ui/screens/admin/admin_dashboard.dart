import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/app_design.dart';
import '../../../core/mock/mock_data.dart';
import '../../components/themed_widgets.dart';

class AdminDashboard extends StatefulWidget {
  const AdminDashboard({super.key});

  @override
  State<AdminDashboard> createState() => _AdminDashboardState();
}

class _AdminDashboardState extends State<AdminDashboard> {
  @override
  Widget build(BuildContext context) {
    final stats = MockData.getMockStats();
    final patients = MockData.mockPatients;
    final criticalCount = patients.where((p) => p.riskLevel == 'critical').length;
    final warningCount = patients.where((p) => p.riskLevel == 'warning').length;
    final stableCount = patients.where((p) => p.riskLevel == 'normal').length;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text("System Dashboard", style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: AppColors.slate800)),
                  Text(
                    DateFormat('EEEE, MMMM d, y • HH:mm:ss').format(DateTime.now()),
                    style: const TextStyle(color: AppColors.slate500, fontSize: 14),
                  ),
                ],
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                decoration: BoxDecoration(
                  color: const Color(0xFFECFDF5),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: const Color(0xFF6EE7B7)),
                ),
                child: Row(
                  children: [
                    Container(width: 8, height: 8, decoration: const BoxDecoration(color: Color(0xFF10B981), shape: BoxShape.circle)),
                    const SizedBox(width: 8),
                    const Text("System Online", style: TextStyle(color: Color(0xFF047857), fontWeight: FontWeight.bold, fontSize: 13)),
                  ],
                ),
              ),
            ],
          ),
          
          const SizedBox(height: 24),

          // Alert Overview Banner (Conditional)
          if (criticalCount > 0)
            _AdminAlertBanner(count: criticalCount, severity: 'Critical'),

          const SizedBox(height: 24),

          // Main Stats Grid
          GridView.count(
            crossAxisCount: 4,
            crossAxisSpacing: 20,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            childAspectRatio: 1.8,
            children: [
              _StatCard(label: "Total Patients", value: patients.length.toString(), icon: Icons.people_rounded, color: AppColors.sky),
              _StatCard(label: "Doctors", value: "8", icon: Icons.medical_services_rounded, color: Colors.blue),
              _StatCard(label: "Supervisors", value: "24", icon: Icons.supervised_user_circle_rounded, color: AppColors.violet),
              _StatCard(label: "Devices", value: "12", icon: Icons.devices_rounded, color: AppColors.emerald),
            ],
          ),

          const SizedBox(height: 24),

          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Left Column: Patient Status
              Expanded(
                flex: 2,
                child: Column(
                  children: [
                    _PatientStatusOverview(critical: criticalCount, warning: warningCount, stable: stableCount),
                    const SizedBox(height: 24),
                    _CriticalPatientsList(patients: patients.where((p) => p.riskLevel == 'critical').toList()),
                  ],
                ),
              ),
              const SizedBox(width: 24),
              // Right Column: System Health & Actions
              Expanded(
                child: Column(
                  children: [
                    _DeviceStatusCard(),
                    const SizedBox(height: 24),
                    _QuickActionsCard(),
                  ],
                ),
              ),
            ],
          ),

          const SizedBox(height: 24),
          
          // Recent Alerts
          const _RecentAlertsSection(),
        ],
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  final String label;
  final String value;
  final IconData icon;
  final Color color;

  const _StatCard({required this.label, required this.value, required this.icon, required this.color});

  @override
  Widget build(BuildContext context) {
    return MurafikCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(color: color.withOpacity(0.1), borderRadius: BorderRadius.circular(12)),
                child: Icon(icon, color: color, size: 24),
              ),
              const SizedBox(width: 12),
              Text(label, style: const TextStyle(color: AppColors.slate500, fontSize: 14, fontWeight: FontWeight.w500)),
            ],
          ),
          Text(value, style: const TextStyle(color: AppColors.slate800, fontSize: 32, fontWeight: FontWeight.bold)),
        ],
      ),
    );
  }
}

class _AdminAlertBanner extends StatelessWidget {
  final int count;
  final String severity;

  const _AdminAlertBanner({required this.count, required this.severity});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xFFFEF2F2),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: const Color(0xFFFCA5A5), width: 2),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(color: const Color(0xFFFEE2E2), borderRadius: BorderRadius.circular(16)),
            child: const Icon(Icons.warning_rounded, color: Color(0xFFDC2626), size: 28),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text("CRITICAL ALERTS ACTIVE", style: TextStyle(color: Color(0xFF991B1B), fontWeight: FontWeight.bold, fontSize: 16)),
                Text("$count critical patients require immediate attention.", style: const TextStyle(color: Color(0xFFDC2626), fontSize: 14)),
              ],
            ),
          ),
          ElevatedButton(
            onPressed: () {},
            style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFFDC2626), foregroundColor: Colors.white),
            child: const Text("View Alerts"),
          ),
        ],
      ),
    );
  }
}

class _PatientStatusOverview extends StatelessWidget {
  final int critical;
  final int warning;
  final int stable;

  const _PatientStatusOverview({required this.critical, required this.warning, required this.stable});

  @override
  Widget build(BuildContext context) {
    return MurafikCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text("Patient Status Overview", style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          const SizedBox(height: 20),
          Row(
            children: [
              _StatusMiniCard(label: "Critical", count: critical, color: Colors.red),
              const SizedBox(width: 16),
              _StatusMiniCard(label: "Warning", count: warning, color: Colors.amber),
              const SizedBox(width: 16),
              _StatusMiniCard(label: "Stable", count: stable, color: AppColors.emerald),
            ],
          ),
        ],
      ),
    );
  }

  Widget _StatusMiniCard({required String label, required int count, required Color color}) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(color: color.withOpacity(0.08), borderRadius: BorderRadius.circular(16), border: Border.all(color: color.withOpacity(0.25))),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(width: 8, height: 8, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
                const SizedBox(width: 8),
                Text(label.toUpperCase(), style: TextStyle(color: color.withOpacity(0.95), fontSize: 10, fontWeight: FontWeight.bold)),
              ],
            ),
            const SizedBox(height: 8),
            Text(count.toString(), style: TextStyle(color: color.withOpacity(0.95), fontSize: 24, fontWeight: FontWeight.bold)),
          ],
        ),
      ),
    );
  }
}

class _CriticalPatientsList extends StatelessWidget {
  final List<dynamic> patients;
  const _CriticalPatientsList({required this.patients});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text("CRITICAL PATIENTS", style: TextStyle(color: AppColors.slate600, fontSize: 12, fontWeight: FontWeight.bold)),
        const SizedBox(height: 12),
        ...patients.map((p) => Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: MurafikCard(
            color: const Color(0xFFFEF2F2),
            border: Border.all(color: const Color(0xFFFCA5A5)),
            child: Row(
              children: [
                Container(
                  width: 40,
                  height: 40,
                  decoration: BoxDecoration(color: Colors.red, borderRadius: BorderRadius.circular(8)),
                  child: Center(child: Text(p.avatar, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold))),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(p.name, style: const TextStyle(fontWeight: FontWeight.bold)),
                      Text("${p.room} • ${p.conditions.join(', ')}", style: const TextStyle(color: AppColors.slate500, fontSize: 12)),
                    ],
                  ),
                ),
                const Icon(Icons.chevron_right_rounded, color: AppColors.slate400),
              ],
            ),
          ),
        )),
      ],
    );
  }
}

class _DeviceStatusCard extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MurafikCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text("Device Status", style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          const SizedBox(height: 16),
          _DeviceStatusRow(label: "Online", count: 11, color: AppColors.emerald, icon: Icons.wifi),
          const SizedBox(height: 12),
          _DeviceStatusRow(label: "Offline", count: 1, color: Colors.red, icon: Icons.wifi_off),
          const SizedBox(height: 12),
          const Divider(),
          const SizedBox(height: 12),
          const Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text("System Uptime", style: TextStyle(color: AppColors.slate600, fontSize: 14)),
              Text("99.8%", style: TextStyle(fontWeight: FontWeight.bold)),
            ],
          ),
        ],
      ),
    );
  }

  Widget _DeviceStatusRow({required String label, required int count, required Color color, required IconData icon}) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(color: color.withOpacity(0.05), borderRadius: BorderRadius.circular(12)),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            children: [
              Icon(icon, color: color, size: 20),
              const SizedBox(width: 8),
              Text(label, style: const TextStyle(fontWeight: FontWeight.w500)),
            ],
          ),
          Text(count.toString(), style: TextStyle(color: color.withOpacity(0.95), fontSize: 18, fontWeight: FontWeight.bold)),
        ],
      ),
    );
  }
}

class _QuickActionsCard extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        gradient: const LinearGradient(colors: [Color(0xFF0EA5E9), Color(0xFF2563EB)]),
        borderRadius: BorderRadius.circular(24),
        boxShadow: AppDesign.cardShadow,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text("Quick Actions", style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
          const SizedBox(height: 16),
          _ActionButton(label: "Add Patient", icon: Icons.add_circle_outline_rounded),
          _ActionButton(label: "Add Doctor", icon: Icons.medical_services_outlined),
          _ActionButton(label: "Register Device", icon: Icons.app_registration_rounded),
        ],
      ),
    );
  }

  Widget _ActionButton({required String label, required IconData icon}) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: ElevatedButton.icon(
        onPressed: () {},
        icon: Icon(icon, size: 18),
        label: Text(label),
        style: ElevatedButton.styleFrom(
          backgroundColor: Colors.white.withOpacity(0.2),
          foregroundColor: Colors.white,
          elevation: 0,
          minimumSize: const Size(double.infinity, 44),
          alignment: Alignment.centerLeft,
          padding: const EdgeInsets.symmetric(horizontal: 16),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        ),
      ),
    );
  }
}

class _RecentAlertsSection extends StatelessWidget {
  const _RecentAlertsSection();

  @override
  Widget build(BuildContext context) {
    return MurafikCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text("Recent Alerts", style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              TextButton(onPressed: () {}, child: const Text("View All →")),
            ],
          ),
          const SizedBox(height: 16),
          ListView.separated(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: 3,
            separatorBuilder: (_, __) => const SizedBox(height: 12),
            itemBuilder: (context, index) {
              return Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(color: AppColors.slate50, borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.slate200)),
                child: Row(
                  children: [
                    const Icon(Icons.warning_amber_rounded, color: Colors.red),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                decoration: BoxDecoration(color: Colors.red.withOpacity(0.1), borderRadius: BorderRadius.circular(8)),
                                child: const Text("CRITICAL", style: TextStyle(color: Colors.red, fontSize: 10, fontWeight: FontWeight.bold)),
                              ),
                              const SizedBox(width: 8),
                              const Text("Ahmed Al-Rashid", style: TextStyle(fontWeight: FontWeight.bold)),
                              const Text(" • Tachycardia", style: TextStyle(color: AppColors.slate500, fontSize: 12)),
                            ],
                          ),
                          const Text("Heart rate exceeding 110 bpm (Current: 112)", style: TextStyle(color: AppColors.slate600, fontSize: 13)),
                        ],
                      ),
                    ),
                    const Text("12:45 PM", style: TextStyle(color: AppColors.slate400, fontSize: 12)),
                  ],
                ),
              );
            },
          ),
        ],
      ),
    );
  }
}
