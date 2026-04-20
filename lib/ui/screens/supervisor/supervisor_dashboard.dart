import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/app_design.dart';
import '../../../core/state/supervisor_state.dart';
import '../../../features/auth/auth_service.dart';
import '../../../models/patient_model.dart';
import '../../components/themed_widgets.dart';
import '../../components/ecg_graph.dart';
import '../../../core/mock/mock_data.dart';

class SupervisorDashboard extends StatefulWidget {
  const SupervisorDashboard({super.key});

  @override
  State<SupervisorDashboard> createState() => _SupervisorDashboardState();
}

class _SupervisorDashboardState extends State<SupervisorDashboard> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadSupervisorData();
    });
  }

  void _loadSupervisorData() {
    final authService = context.read<AuthService>();
    final state = context.read<SupervisorState>();

    try {
      // Load supervisor data if authenticated
      if (authService.isAuthenticated &&
          authService.currentUser != null &&
          authService.currentUser!.supervisorId != null &&
          state.currentSupervisor == null &&
          !state.isLoading) {
        state.fetchSupervisorData(authService.currentUser!.supervisorId!);
      }

      // In mock mode, ensure supervisor has patients assigned
      if (state.monitoredPatients.isEmpty) {
        final ahmed = MockData.mockPatients[0];
        state.selectPatient(ahmed);
      }
    } catch (e) {
      debugPrint("❌ Error loading supervisor dashboard: $e");
    }
  }

  @override
  Widget build(BuildContext context) {
    return Consumer<SupervisorState>(
      builder: (context, state, _) {
        final isLoading = state.isLoading;
        final error = state.error;
        final patients = MockData.mockPatients; // Fallback to all patients for mock supervisor
        final selected = state.selectedPatient ?? (patients.isNotEmpty ? patients[0] : null);

        if (isLoading) {
          return const Scaffold(body: Center(child: CircularProgressIndicator()));
        }

        if (error != null) {
          return Scaffold(body: Center(child: Text("Error: $error")));
        }

        if (selected == null) {
          return const Scaffold(
            body: Center(
              child: Text("No patients assigned to monitor."),
            ),
          );
        }

        final criticalPatient = patients.firstWhere((p) => p.riskLevel == 'critical', orElse: () => selected);
        final hasGlobalCritical = patients.any((p) => p.riskLevel == 'critical');

        return Scaffold(
          backgroundColor: AppColors.background,
          body: Stack(
            children: [
              CustomScrollView(
                slivers: [
                  if (hasGlobalCritical)
                    const SliverToBoxAdapter(child: SizedBox(height: 84)),

                  // Gradient Header with Patient Selector
                  _SupervisorHeader(
                    selectedPatient: selected,
                    allPatients: patients,
                    onSelect: (p) => state.selectPatient(p),
                  ),

                  const SliverToBoxAdapter(child: SizedBox(height: 20)),

                  SliverPadding(
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    sliver: SliverList(
                      delegate: SliverChildListDelegate([
                        // Hero Vitals (Figma style)
                        _HeroVitalsRow(patient: selected),
                        
                        const SizedBox(height: 20),
                        
                        // Live ECG Stream
                        _SupervisorECGSection(patient: selected),
                        
                        const SizedBox(height: 20),
                        
                        // Secondary Vitals Grid
                        _SecondaryVitalsGrid(patient: selected),
                        
                        const SizedBox(height: 20),
                        
                        // Recent Alerts
                        _RecentAlertsSection(patient: selected),
                        
                        const SizedBox(height: 40),
                      ]),
                    ),
                  ),
                ],
              ),

              // Sticky Critical Alert Banner
              if (hasGlobalCritical)
                Positioned(
                  top: 0,
                  left: 0,
                  right: 0,
                  child: CriticalAlertBanner(
                    patientName: criticalPatient.name,
                    room: criticalPatient.room ?? 'N/A',
                    onTap: () => state.selectPatient(criticalPatient),
                  ),
                ),
            ],
          ),
        );
      },
    );
  }
}

class _SupervisorHeader extends StatelessWidget {
  final PatientModel selectedPatient;
  final List<PatientModel> allPatients;
  final Function(PatientModel) onSelect;

  const _SupervisorHeader({
    required this.selectedPatient,
    required this.allPatients,
    required this.onSelect,
  });

  @override
  Widget build(BuildContext context) {
    return SliverAppBar(
      expandedHeight: 220,
      pinned: true,
      backgroundColor: Colors.transparent,
      elevation: 0,
      flexibleSpace: FlexibleSpaceBar(
        background: Container(
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [Color(0xFF7C3AED), Color(0xFF8B5CF6), Color(0xFF6D28D9)],
              stops: [0.0, 0.5, 1.0],
            ),
          ),
          padding: const EdgeInsets.fromLTRB(20, 48, 20, 20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        "Supervisor Dashboard",
                        style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
                      ),
                      Text(
                        DateFormat('HH:mm:ss').format(DateTime.now()),
                        style: TextStyle(color: Colors.white.withOpacity(0.8), fontSize: 14, fontWeight: FontWeight.w500),
                      ),
                    ],
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                    decoration: BoxDecoration(
                      color: Colors.white.withOpacity(0.2),
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: Colors.white.withOpacity(0.3)),
                    ),
                    child: Row(
                      children: [
                        Container(
                          width: 8,
                          height: 8,
                          decoration: const BoxDecoration(color: Color(0xFF34D399), shape: BoxShape.circle),
                        ),
                        const SizedBox(width: 8),
                        const Text("LIVE", style: TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold)),
                      ],
                    ),
                  ),
                ],
              ),
              const Spacer(),
              
              // Patient Selector (Figma style)
              Container(
                decoration: BoxDecoration(
                  color: Colors.white.withOpacity(0.15),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: Colors.white.withOpacity(0.2), width: 1.5),
                ),
                child: Material(
                  color: Colors.transparent,
                  child: InkWell(
                    onTap: () => _showPatientPicker(context),
                    borderRadius: BorderRadius.circular(20),
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Row(
                        children: [
                          Container(
                            width: 50,
                            height: 50,
                            decoration: BoxDecoration(
                              color: selectedPatient.riskLevel == 'critical' ? Colors.red : selectedPatient.riskLevel == 'warning' ? Colors.amber : AppColors.emerald,
                              borderRadius: BorderRadius.circular(14),
                              boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.1), blurRadius: 8)],
                            ),
                            child: Center(
                              child: Text(selectedPatient.avatar, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 18)),
                            ),
                          ),
                          const SizedBox(width: 16),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text("Currently Monitoring", style: TextStyle(color: Color(0xFFDDD6FE), fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 0.5)),
                                Text(selectedPatient.name, style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w900)),
                                Text("${selectedPatient.room} • ${selectedPatient.age}y", style: TextStyle(color: Colors.white.withOpacity(0.7), fontSize: 13)),
                              ],
                            ),
                          ),
                          const Icon(Icons.keyboard_arrow_down_rounded, color: Colors.white, size: 28),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _showPatientPicker(BuildContext context) {
    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(30))),
      builder: (context) {
        return Container(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text("Select Member to Monitor", style: TextStyle(fontSize: 20, fontWeight: FontWeight.w900, color: AppColors.slate800)),
              const SizedBox(height: 20),
              Flexible(
                child: ListView.separated(
                  shrinkWrap: true,
                  itemCount: allPatients.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 12),
                  itemBuilder: (context, index) {
                    final p = allPatients[index];
                    return MurafikCard(
                      padding: const EdgeInsets.all(12),
                      onTap: () {
                        onSelect(p);
                        Navigator.pop(context);
                      },
                      border: Border.all(color: p.patientId == selectedPatient.patientId ? const Color(0xFF8B5CF6) : AppColors.slate200, width: 2),
                      child: Row(
                        children: [
                          Container(
                            width: 44,
                            height: 44,
                            decoration: BoxDecoration(
                              color: p.riskLevel == 'critical' ? Colors.red : p.riskLevel == 'warning' ? Colors.amber : AppColors.emerald,
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: Center(child: Text(p.avatar, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold))),
                          ),
                          const SizedBox(width: 16),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(p.name, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                                Text(p.room ?? 'N/A', style: const TextStyle(color: AppColors.slate500, fontSize: 13)),
                              ],
                            ),
                          ),
                          if (p.riskLevel != 'normal')
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                              decoration: BoxDecoration(
                                color: p.riskLevel == 'critical' ? const Color(0xFFFEE2E2) : const Color(0xFFFFFBEB),
                                borderRadius: BorderRadius.circular(10),
                              ),
                              child: Text(
                                p.riskLevel.toUpperCase(),
                                style: TextStyle(
                                  color: p.riskLevel == 'critical' ? Colors.red : AppColors.amber700,
                                  fontSize: 10,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ),
                        ],
                      ),
                    );
                  },
                ),
              ),
              const SizedBox(height: 20),
            ],
          ),
        );
      },
    );
  }
}

class _HeroVitalsRow extends StatelessWidget {
  final PatientModel patient;
  const _HeroVitalsRow({required this.patient});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: VitalCard(
            label: "Heart Rate",
            value: "92",
            unit: "bpm",
            icon: Icons.favorite_rounded,
            status: patient.riskLevel,
          ),
        ),
        const SizedBox(width: 16),
        Expanded(
          child: VitalCard(
            label: "Blood Oxygen",
            value: "97",
            unit: "%",
            icon: Icons.air_rounded,
            status: "normal",
          ),
        ),
      ],
    );
  }
}

class _SupervisorECGSection extends StatelessWidget {
  final PatientModel patient;
  const _SupervisorECGSection({required this.patient});

  @override
  Widget build(BuildContext context) {
    return MurafikCard(
      padding: EdgeInsets.zero,
      color: const Color(0xFF0F172A),
      radius: 24,
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(20),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Row(
                  children: [
                    Icon(Icons.query_stats_rounded, color: Color(0xFF34D399), size: 20),
                    SizedBox(width: 8),
                    Text("LIVE CARDIAC STREAM", style: TextStyle(color: Color(0xFF34D399), fontSize: 13, fontWeight: FontWeight.w900, letterSpacing: 0.5)),
                  ],
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(color: const Color(0xFF34D399).withOpacity(0.2), borderRadius: BorderRadius.circular(20)),
                  child: const Text("BUFFERING", style: TextStyle(color: Color(0xFF34D399), fontSize: 9, fontWeight: FontWeight.bold)),
                ),
              ],
            ),
          ),
          const ECGGraph(color: Color(0xFF34D399), height: 100),
          const SizedBox(height: 10),
        ],
      ),
    );
  }
}

class _SecondaryVitalsGrid extends StatelessWidget {
  final PatientModel patient;
  const _SecondaryVitalsGrid({required this.patient});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        _SecondaryStatCard(label: "Glucose", value: "142", unit: "mg/dL", icon: Icons.water_drop_rounded, color: Colors.blue),
        const SizedBox(height: 12),
        _SecondaryStatCard(label: "Temperature", value: "37.1", unit: "°C", icon: Icons.thermostat_rounded, color: Colors.orange),
        const SizedBox(height: 12),
        _SecondaryStatCard(label: "Blood Pressure", value: "128/84", unit: "mmHg", icon: Icons.speed_rounded, color: Colors.purple),
      ],
    );
  }

  Widget _SecondaryStatCard({required String label, required String value, required String unit, required IconData icon, required Color color}) {
    return MurafikCard(
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(color: color.withOpacity(0.1), borderRadius: BorderRadius.circular(12)),
            child: Icon(icon, color: color, size: 24),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Text(label, style: const TextStyle(color: AppColors.slate600, fontSize: 16, fontWeight: FontWeight.w600)),
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text(value, style: const TextStyle(color: AppColors.slate800, fontSize: 24, fontWeight: FontWeight.w900)),
              Text(unit, style: const TextStyle(color: AppColors.slate500, fontSize: 12, fontWeight: FontWeight.w600)),
            ],
          ),
        ],
      ),
    );
  }
}

class _RecentAlertsSection extends StatelessWidget {
  final PatientModel patient;
  const _RecentAlertsSection({required this.patient});

  @override
  Widget build(BuildContext context) {
    final alerts = MockData.getMockAlerts(patient.patientId);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text("RECENT ALERTS", style: TextStyle(color: AppColors.slate800, fontSize: 16, fontWeight: FontWeight.bold)),
        const SizedBox(height: 16),
        if (alerts.isEmpty)
          const Center(
            child: Padding(
              padding: EdgeInsets.all(20),
              child: Text("No recent alerts for this member.", style: TextStyle(color: AppColors.slate500)),
            ),
          )
        else
          ListView.separated(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: alerts.length,
            separatorBuilder: (_, __) => const SizedBox(height: 12),
            itemBuilder: (context, index) {
              final alert = alerts[index];
              final isCritical = alert.severity == 'Critical';
              return Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: isCritical ? const Color(0xFFFEF2F2) : const Color(0xFFFFFBEB),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: isCritical ? Colors.red.shade200 : Colors.amber.shade200),
                ),
                child: Row(
                  children: [
                    Icon(Icons.warning_amber_rounded, color: isCritical ? Colors.red : AppColors.amber700),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(alert.alertType, style: TextStyle(color: isCritical ? Colors.red : Colors.amber.shade900, fontWeight: FontWeight.bold)),
                          Text(DateFormat('hh:mm a').format(alert.createdAt), style: const TextStyle(color: AppColors.slate500, fontSize: 12)),
                        ],
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
      ],
    );
  }
}
