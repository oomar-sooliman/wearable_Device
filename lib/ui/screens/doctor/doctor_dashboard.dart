import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/app_design.dart';
import '../../../core/state/doctor_state.dart';
import '../../../features/auth/auth_service.dart';
import '../../../models/patient_model.dart';
import '../../components/themed_widgets.dart';
import '../../components/ecg_graph.dart';
import '../../../core/mock/mock_data.dart';

class DoctorDashboard extends StatefulWidget {
  const DoctorDashboard({super.key});

  @override
  State<DoctorDashboard> createState() => _DoctorDashboardState();
}

class _DoctorDashboardState extends State<DoctorDashboard> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadDoctorData();
    });
  }

  void _loadDoctorData() {
    final authService = context.read<AuthService>();
    final doctorState = context.read<DoctorState>();

    if (authService.isAuthenticated &&
        authService.currentUser != null &&
        authService.currentUser!.doctorId != null &&
        doctorState.patientsOverview.isEmpty &&
        !doctorState.isLoading) {
      try {
        doctorState.loadDashboard(authService.currentUser!.doctorId!);
      } catch (e) {
        debugPrint("❌ Error loading doctor dashboard: $e");
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Selector<DoctorState, (bool, String?, int, List<PatientModel>)>(
      selector: (_, state) {
        // Use mock data as fallback if API data is empty
        final patients = state.patientsOverview.isNotEmpty 
          ? state.patientsOverview 
          : MockData.mockPatients;
        return (state.isLoading, state.error, state.criticalCount, patients);
      },
      builder: (context, data, _) {
        final isLoading = data.$1;
        final error = data.$2;
        final criticalCount = data.$3;
        final patients = data.$4;

        // Show loading only initially, not if we have mock data
        if (isLoading && patients.isEmpty) {
          return const Scaffold(body: Center(child: CircularProgressIndicator()));
        }
        
        // Don't show errors if we have mock data to display
        if (error != null && patients.isEmpty) {
          return Scaffold(body: Center(child: Text("Error: $error")));
        }

        return Scaffold(
          backgroundColor: AppColors.background,
          body: Stack(
            children: [
              CustomScrollView(
                slivers: [
                  // Pull padding for Critical Banner
                  if (criticalCount > 0)
                    const SliverToBoxAdapter(child: SizedBox(height: 84)),
                  
                  // Gradient Header
                  const _DoctorDashboardHeader(),
                  
                  const SliverToBoxAdapter(child: SizedBox(height: 20)),
                  
                  // Dashboard Content
                  SliverPadding(
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    sliver: SliverList(
                      delegate: SliverChildListDelegate([
                        const _ViewingContextCard(),
                        const SizedBox(height: 20),
                        const _SelectedPatientVitalsCard(),
                        const SizedBox(height: 20),
                        const _AllPatientsList(),
                        const SizedBox(height: 40),
                      ]),
                    ),
                  ),
                ],
              ),

              // Sticky Critical Alert Banner (Figma style)
              if (criticalCount > 0)
                Positioned(
                  top: 0,
                  left: 0,
                  right: 0,
                  child: Selector<DoctorState, PatientModel?>(
                    selector: (_, state) {
                      final patients = state.patientsOverview.isNotEmpty 
                        ? state.patientsOverview 
                        : MockData.mockPatients;
                      if (patients.isEmpty) return null;
                      try {
                        return patients.firstWhere((p) => p.riskLevel == 'critical');
                      } catch (e) {
                        return null;
                      }
                    },
                    builder: (context, criticalPatient, _) {
                      if (criticalPatient == null) return const SizedBox.shrink();
                      return CriticalAlertBanner(
                        patientName: criticalPatient.name,
                        room: criticalPatient.room ?? 'N/A',
                        onTap: () {
                          try {
                            context.read<DoctorState>().selectPatient(criticalPatient);
                          } catch (e) {
                            debugPrint("Error selecting patient: $e");
                          }
                        },
                      );
                    },
                  ),
                ),
            ],
          ),
        );
      },
    );
  }
}

class _DoctorDashboardHeader extends StatelessWidget {
  const _DoctorDashboardHeader();

  @override
  Widget build(BuildContext context) {
    return SliverAppBar(
      expandedHeight: 200,
      pinned: true,
      backgroundColor: Colors.transparent,
      elevation: 0,
      flexibleSpace: FlexibleSpaceBar(
        background: Container(
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [Color(0xFF2563EB), Color(0xFF0284C7), Color(0xFF1E40AF)],
              stops: [0.0, 0.5, 1.0],
            ),
          ),
          padding: const EdgeInsets.fromLTRB(20, 40, 20, 20),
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
                        "Doctor Dashboard",
                        style: TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold),
                      ),
                      Text(
                        DateFormat('HH:mm:ss').format(DateTime.now()),
                        style: TextStyle(color: Colors.white.withOpacity(0.8), fontSize: 14, fontWeight: FontWeight.w500),
                      ),
                    ],
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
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
                          decoration: const BoxDecoration(
                            color: Color(0xFF34D399),
                            shape: BoxShape.circle,
                            boxShadow: [BoxShadow(color: Color(0xFF34D399), blurRadius: 4)],
                          ),
                        ),
                        const SizedBox(width: 8),
                        const Text(
                          "LIVE",
                          style: TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const Spacer(),
              const _QuickStatsRow(),
            ],
          ),
        ),
      ),
    );
  }
}

class _QuickStatsRow extends StatelessWidget {
  const _QuickStatsRow();

  @override
  Widget build(BuildContext context) {
    return Selector<DoctorState, (int, int, int)>(
      selector: (_, state) => (state.patientsOverview.length, state.criticalCount, state.warningCount),
      builder: (context, data, _) {
        return Row(
          children: [
            _buildStat(data.$1.toString(), "Total Patients", Colors.white.withOpacity(0.2)),
            const SizedBox(width: 12),
            _buildStat(data.$2.toString(), "Critical", const Color(0xFFEF4444).withOpacity(0.3), borderColor: const Color(0xFFFECACA)),
            const SizedBox(width: 12),
            _buildStat(data.$3.toString(), "Warning", const Color(0xFFF59E0B).withOpacity(0.3), borderColor: const Color(0xFFFDE68A)),
          ],
        );
      },
    );
  }

  Widget _buildStat(String value, String label, Color bg, {Color? borderColor}) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: bg,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: borderColor ?? Colors.white.withOpacity(0.3), width: borderColor != null ? 1.5 : 1),
        ),
        child: Column(
          children: [
            Text(value, style: const TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.bold)),
            Text(label, style: TextStyle(color: Colors.white.withOpacity(0.9), fontSize: 10, fontWeight: FontWeight.w500)),
          ],
        ),
      ),
    );
  }
}

class _ViewingContextCard extends StatelessWidget {
  const _ViewingContextCard();

  @override
  Widget build(BuildContext context) {
    return Selector<DoctorState, PatientModel?>(
      selector: (_, state) => state.selectedPatient,
      builder: (context, patient, _) {
        if (patient == null) return const SizedBox.shrink();
        return Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            gradient: const LinearGradient(colors: [Color(0xFFF0F9FF), Color(0xFFDBEAFE)]),
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: const Color(0xFFBAE6FD), width: 2),
            boxShadow: AppDesign.cardShadow,
          ),
          child: Row(
            children: [
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(color: AppColors.sky600, borderRadius: BorderRadius.circular(12)),
                child: const Icon(Icons.show_chart_rounded, color: Colors.white, size: 28),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text("Currently Viewing", style: TextStyle(color: AppColors.sky700, fontSize: 10, fontWeight: FontWeight.w900, letterSpacing: 0.5)),
                    Text(patient.name, style: const TextStyle(color: AppColors.slate800, fontSize: 20, fontWeight: FontWeight.w900)),
                    Text("${patient.room} • Vital data below is for this patient", style: TextStyle(color: AppColors.slate600, fontSize: 12, fontWeight: FontWeight.w500)),
                  ],
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}

class _SelectedPatientVitalsCard extends StatelessWidget {
  const _SelectedPatientVitalsCard();

  @override
  Widget build(BuildContext context) {
    return Selector<DoctorState, PatientModel?>(
      selector: (_, state) => state.selectedPatient,
      builder: (context, patient, _) {
        if (patient == null) return const SizedBox.shrink();
        
        final hrStatus = patient.riskLevel; // Syncing with patient overall status for mock
        
        return Column(
          children: [
            MurafikCard(
              padding: EdgeInsets.zero,
              radius: 24,
              child: Column(
                children: [
                  // Card Header
                  Container(
                    padding: const EdgeInsets.all(20),
                    decoration: const BoxDecoration(
                      gradient: LinearGradient(colors: [Color(0xFF0284C7), Color(0xFF2563EB)]),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Row(
                          children: [
                            Container(
                              width: 56,
                              height: 56,
                              decoration: BoxDecoration(
                                color: patient.riskLevel == 'critical' ? Colors.red : patient.riskLevel == 'warning' ? Colors.amber : AppColors.emerald,
                                borderRadius: BorderRadius.circular(16),
                              ),
                              child: Center(
                                child: Text(patient.avatar, style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
                              ),
                            ),
                            const SizedBox(width: 16),
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(patient.name, style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
                                Text("${patient.age}y • ${patient.gender} • ${patient.room}", style: TextStyle(color: Colors.white.withOpacity(0.8), fontSize: 14)),
                              ],
                            ),
                          ],
                        ),
                        const Icon(Icons.chevron_right_rounded, color: Colors.white, size: 28),
                      ],
                    ),
                  ),
                  
                  // Live ECG
                  Container(
                    color: const Color(0xFF0F172A),
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Row(
                              children: [
                                Container(width: 10, height: 10, decoration: const BoxDecoration(color: Color(0xFF34D399), shape: BoxShape.circle)),
                                const SizedBox(width: 8),
                                const Text("LIVE ECG", style: TextStyle(color: Color(0xFF34D399), fontSize: 14, fontWeight: FontWeight.bold)),
                              ],
                            ),
                            const Text("92 bpm", style: TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold)),
                          ],
                        ),
                        const SizedBox(height: 16),
                        ECGGraph(color: const Color(0xFF34D399), height: 100),
                      ],
                    ),
                  ),
                  
                  // Vitals Grid
                  Padding(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text("CRITICAL VITALS", style: TextStyle(color: AppColors.slate600, fontSize: 12, fontWeight: FontWeight.bold)),
                        const SizedBox(height: 12),
                        VitalCard(
                          label: "Heart Rate",
                          value: "92",
                          unit: "bpm",
                          icon: Icons.favorite_rounded,
                          status: hrStatus,
                          isLarge: true,
                        ),
                        const SizedBox(height: 12),
                        const VitalCard(
                          label: "Oxygen Level",
                          value: "96",
                          unit: "%",
                          icon: Icons.air_rounded,
                          status: "normal",
                          isLarge: true,
                        ),
                        const SizedBox(height: 20),
                        const Text("OTHER VITALS", style: TextStyle(color: AppColors.slate600, fontSize: 12, fontWeight: FontWeight.bold)),
                        const SizedBox(height: 12),
                        Row(
                          children: [
                            Expanded(
                              child: Container(
                                padding: const EdgeInsets.all(16),
                                decoration: BoxDecoration(
                                  color: AppColors.slate50,
                                  borderRadius: BorderRadius.circular(16),
                                  border: Border.all(color: AppColors.slate200),
                                ),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    const Text("Temperature", style: TextStyle(color: AppColors.slate600, fontSize: 12, fontWeight: FontWeight.w500)),
                                    const SizedBox(height: 4),
                                    RichText(
                                      text: const TextSpan(
                                        style: TextStyle(color: AppColors.slate800, fontSize: 20, fontWeight: FontWeight.bold),
                                        children: [
                                          TextSpan(text: "37.2"),
                                          TextSpan(text: " °C", style: TextStyle(fontSize: 14, color: AppColors.slate500)),
                                        ],
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Container(
                                padding: const EdgeInsets.all(16),
                                decoration: BoxDecoration(
                                  color: AppColors.slate50,
                                  borderRadius: BorderRadius.circular(16),
                                  border: Border.all(color: AppColors.slate200),
                                ),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    const Text("Blood Pressure", style: TextStyle(color: AppColors.slate600, fontSize: 12, fontWeight: FontWeight.w500)),
                                    const SizedBox(height: 4),
                                    const Text("148/94", style: TextStyle(color: AppColors.slate800, fontSize: 20, fontWeight: FontWeight.bold)),
                                  ],
                                ),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        );
      },
    );
  }
}

class _AllPatientsList extends StatelessWidget {
  const _AllPatientsList();

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Text("ALL PATIENTS", style: TextStyle(color: AppColors.slate800, fontSize: 16, fontWeight: FontWeight.bold)),
            Selector<DoctorState, int>(
              selector: (_, state) => state.patientsOverview.length,
              builder: (context, count, _) => Text("$count total", style: const TextStyle(color: AppColors.slate500, fontSize: 14)),
            ),
          ],
        ),
        const SizedBox(height: 16),
        Selector<DoctorState, (List<PatientModel>, PatientModel?)>(
          selector: (_, state) => (state.patientsOverview, state.selectedPatient),
          builder: (context, data, _) {
            final patients = data.$1;
            final selected = data.$2;
            
            return ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: patients.length,
              separatorBuilder: (_, __) => const SizedBox(height: 12),
              itemBuilder: (context, index) {
                final patient = patients[index];
                final isSelected = selected?.patientId == patient.patientId;
                
                return MurafikCard(
                  padding: const EdgeInsets.all(16),
                  onTap: () => context.read<DoctorState>().selectPatient(patient),
                  border: isSelected ? Border.all(color: AppColors.sky600, width: 2) : Border.all(color: AppColors.slate200),
                  color: isSelected ? const Color(0xFFF0F9FF) : Colors.white,
                  child: Row(
                    children: [
                      Container(
                        width: 48,
                        height: 48,
                        decoration: BoxDecoration(
                          color: patient.riskLevel == 'critical' ? Colors.red : patient.riskLevel == 'warning' ? Colors.amber : AppColors.emerald,
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Center(
                          child: Text(patient.avatar, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                        ),
                      ),
                      const SizedBox(width: 16),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(patient.name, style: const TextStyle(color: AppColors.slate800, fontSize: 16, fontWeight: FontWeight.bold)),
                            Text(patient.room ?? 'N/A', style: const TextStyle(color: AppColors.slate500, fontSize: 14)),
                          ],
                        ),
                      ),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          const Text("92", style: TextStyle(color: AppColors.slate800, fontSize: 18, fontWeight: FontWeight.bold)),
                          const Text("bpm", style: TextStyle(color: AppColors.slate500, fontSize: 12)),
                        ],
                      ),
                    ],
                  ),
                );
              },
            );
          },
        ),
      ],
    );
  }
}
