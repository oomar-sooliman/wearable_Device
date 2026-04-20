import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/app_design.dart';
import '../../../core/state/patient_state.dart';
import '../../../features/auth/auth_service.dart';
import '../../../models/patient_model.dart';
import '../../components/themed_widgets.dart';
import '../../components/ecg_graph.dart';
import '../../../core/mock/mock_data.dart';

class PatientDashboard extends StatefulWidget {
  const PatientDashboard({super.key});

  @override
  State<PatientDashboard> createState() => _PatientDashboardState();
}

class _PatientDashboardState extends State<PatientDashboard> {
  bool _showEmergencyModal = false;
  bool _emergencyCalled = false;

  void _handleEmergency() {
    setState(() => _emergencyCalled = true);
    Future.delayed(const Duration(seconds: 3), () {
      if (mounted) {
        setState(() {
          _showEmergencyModal = false;
          _emergencyCalled = false;
        });
      }
    });
  }

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadPatientData();
    });
  }

  void _loadPatientData() {
    final authService = context.read<AuthService>();
    final patientState = context.read<PatientState>();

    if (authService.isAuthenticated &&
        authService.currentUser != null &&
        authService.currentUser!.patientId != null &&
        patientState.currentPatient == null &&
        !patientState.isLoading) {
      try {
        patientState.fetchPatientData(authService.currentUser!.patientId!);
      } catch (e) {
        debugPrint("❌ Error loading patient dashboard: $e");
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final patientState = context.watch<PatientState>();
    // Use mock patient as fallback if API data is empty
    final patient = patientState.currentPatient ?? (MockData.mockPatients.isNotEmpty ? MockData.mockPatients[0] : null);

    if (patient == null && patientState.isLoading) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }

    if (patient == null) {
      return Scaffold(body: Center(child: Text("Error: ${patientState.error ?? 'No patient data'}")));
    }

    final hasCriticalAlert = patient.riskLevel == 'critical';

    return Scaffold(
      backgroundColor: AppColors.background,
      body: Stack(
        children: [
          CustomScrollView(
            slivers: [
              // Header
              _PatientHeader(patient: patient),

              SliverPadding(
                padding: const EdgeInsets.all(20),
                sliver: SliverList(
                  delegate: SliverChildListDelegate([
                    const SizedBox(height: 10),
                    
                    // Emergency Button
                    _EmergencyButton(onPressed: () => setState(() => _showEmergencyModal = true)),
                    
                    const SizedBox(height: 24),
                    
                    Text("YOUR VITALS", style: TextStyle(color: AppColors.slate600, fontSize: 13, fontWeight: FontWeight.w900, letterSpacing: 1)),
                    const SizedBox(height: 16),
                    
                    // Massive Heart Rate Card
                    _MassiveVitalCard(
                      label: "Heart Rate",
                      value: "92",
                      unit: "bpm",
                      icon: Icons.favorite_rounded,
                      status: patient.riskLevel,
                      description: "beats per minute",
                    ),
                    
                    const SizedBox(height: 20),
                    
                    // Massive SpO2 Card
                    const _MassiveVitalCard(
                      label: "Blood Oxygen",
                      value: "98",
                      unit: "%",
                      icon: Icons.air_rounded,
                      status: "normal",
                      description: "oxygen level",
                    ),
                    
                    const SizedBox(height: 24),
                    
                    // Live ECG
                    _LiveECGSection(),
                    
                    const SizedBox(height: 24),
                    
                    Text("OTHER MEASUREMENTS", style: TextStyle(color: AppColors.slate600, fontSize: 13, fontWeight: FontWeight.w900, letterSpacing: 1)),
                    const SizedBox(height: 16),
                    
                    _SecondaryVitalsGrid(patient: patient),
                    
                    const SizedBox(height: 32),
                    
                    // Care Team
                    _CareTeamCard(doctorName: patient.doctorName),
                    
                    const SizedBox(height: 60),
                  ]),
                ),
              ),
            ],
          ),

          // Emergency Modal Overlay
          if (_showEmergencyModal)
            _EmergencyOverlay(
              isCalled: _emergencyCalled,
              onCall: _handleEmergency,
              onCancel: () => setState(() => _showEmergencyModal = false),
            ),
        ],
      ),
    );
  }
}

class _PatientHeader extends StatelessWidget {
  final PatientModel patient;
  const _PatientHeader({required this.patient});

  @override
  Widget build(BuildContext context) {
    return SliverAppBar(
      expandedHeight: 180,
      pinned: true,
      backgroundColor: Colors.transparent,
      elevation: 0,
      flexibleSpace: FlexibleSpaceBar(
        background: Container(
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [Color(0xFF059669), Color(0xFF10B981), Color(0xFF047857)],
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
                      Text(
                        "Hello, ${patient.name.split(' ')[0]} 👋",
                        style: const TextStyle(color: Colors.white, fontSize: 24, fontWeight: FontWeight.w900),
                      ),
                      Text(
                        DateFormat('EEEE, MMM d • HH:mm').format(DateTime.now()),
                        style: TextStyle(color: Colors.white.withOpacity(0.8), fontSize: 15, fontWeight: FontWeight.w500),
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
                          decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle),
                        ),
                        const SizedBox(width: 8),
                        const Text("LIVE", style: TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold)),
                      ],
                    ),
                  ),
                ],
              ),
              const Spacer(),
              _StatusBadge(status: patient.riskLevel),
            ],
          ),
        ),
      ),
    );
  }
}

class _StatusBadge extends StatelessWidget {
  final String status;
  const _StatusBadge({required this.status});

  @override
  Widget build(BuildContext context) {
    final isCritical = status == 'critical';
    final isWarning = status == 'warning';

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: isCritical ? Colors.red.withOpacity(0.3) : isWarning ? Colors.amber.withOpacity(0.3) : Colors.white.withOpacity(0.2),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white.withOpacity(0.3), width: 1.5),
      ),
      child: Column(
        children: [
          const Text("Current Health Status", style: TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w600)),
          const SizedBox(height: 4),
          Text(
            isCritical ? "⚠️ NEEDS ATTENTION" : isWarning ? "⚡ MONITORING" : "✅ ALL GOOD",
            style: const TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.w900),
          ),
        ],
      ),
    );
  }
}

class _EmergencyButton extends StatelessWidget {
  final VoidCallback onPressed;
  const _EmergencyButton({required this.onPressed});

  @override
  Widget build(BuildContext context) {
    return MurafikCard(
      padding: EdgeInsets.zero,
      color: Colors.red,
      radius: 24,
      onTap: onPressed,
      border: Border.all(color: const Color(0xFFFCA5A5), width: 4),
      child: Container(
        padding: const EdgeInsets.all(24),
        decoration: const BoxDecoration(
          gradient: LinearGradient(colors: [Color(0xFFDC2626), Color(0xFFB91C1C)]),
        ),
        child: const Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.phone_in_talk_rounded, color: Colors.white, size: 40),
            SizedBox(width: 20),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text("EMERGENCY HELP", style: TextStyle(color: Colors.white, fontSize: 24, fontWeight: FontWeight.w900)),
                Text("Tap for immediate assistance", style: TextStyle(color: Color(0xFFFEE2E2), fontSize: 14, fontWeight: FontWeight.w600)),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _MassiveVitalCard extends StatelessWidget {
  final String label;
  final String value;
  final String unit;
  final IconData icon;
  final String status;
  final String description;

  const _MassiveVitalCard({
    required this.label,
    required this.value,
    required this.unit,
    required this.icon,
    required this.status,
    required this.description,
  });

  @override
  Widget build(BuildContext context) {
    final isCritical = status == 'critical';
    final isWarning = status == 'warning';
    
    final color = isCritical ? const Color(0xFFDC2626) : isWarning ? const Color(0xFFD97706) : const Color(0xFF059669);
    final bgColor = isCritical ? const Color(0xFFFEF2F2) : isWarning ? const Color(0xFFFFFBEB) : const Color(0xFFECFDF5);
    final borderColor = isCritical ? const Color(0xFFFCA5A5) : isWarning ? const Color(0xFFFCD34D) : const Color(0xFF6EE7B7);

    return Container(
      padding: const EdgeInsets.all(28),
      decoration: BoxDecoration(
        color: bgColor,
        borderRadius: BorderRadius.circular(32),
        border: Border.all(color: borderColor, width: 3),
        boxShadow: AppDesign.cardShadow,
      ),
      child: Column(
        children: [
          Row(
            children: [
              Container(
                width: 60,
                height: 60,
                decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20)),
                child: Icon(icon, color: color, size: 36),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(label.toUpperCase(), style: TextStyle(color: AppColors.slate600, fontSize: 15, fontWeight: FontWeight.w900)),
                    const Text("Updating live...", style: TextStyle(color: AppColors.slate500, fontSize: 13)),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                decoration: BoxDecoration(color: color.withOpacity(0.2), borderRadius: BorderRadius.circular(20)),
                child: Text(
                  isCritical ? "⚠️ HIGH" : isWarning ? "⚡ ELEVATED" : "✅ GOOD",
                  style: TextStyle(color: color, fontSize: 12, fontWeight: FontWeight.bold),
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),
          Text(value, style: TextStyle(color: color, fontSize: 80, fontWeight: FontWeight.w900, letterSpacing: -2)),
          Text(description, style: TextStyle(color: color.withOpacity(0.8), fontSize: 18, fontWeight: FontWeight.bold)),
        ],
      ),
    );
  }
}

class _LiveECGSection extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MurafikCard(
      padding: EdgeInsets.zero,
      color: const Color(0xFF0F172A),
      radius: 24,
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            const Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    Icon(Icons.monitor_heart_rounded, color: Color(0xFF34D399), size: 20),
                    SizedBox(width: 8),
                    Text("LIVE ECG MONITOR", style: TextStyle(color: Color(0xFF34D399), fontSize: 14, fontWeight: FontWeight.w900)),
                  ],
                ),
              ],
            ),
            const SizedBox(height: 16),
            const ECGGraph(color: Color(0xFF34D399), height: 100),
          ],
        ),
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
        _SecondaryCard(label: "Body Temperature", value: "37.2", unit: "°C"),
        const SizedBox(height: 12),
        _SecondaryCard(label: "Blood Pressure", value: "128/84", unit: ""),
        const SizedBox(height: 12),
        _SecondaryCard(label: "Blood Sugar", value: "142", unit: "mg/dL"),
      ],
    );
  }

  Widget _SecondaryCard({required String label, required String value, required String unit}) {
    return MurafikCard(
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(color: AppColors.slate600, fontSize: 16, fontWeight: FontWeight.w600)),
          Row(
            crossAxisAlignment: CrossAxisAlignment.baseline,
            textBaseline: TextBaseline.alphabetic,
            children: [
              Text(value, style: const TextStyle(color: AppColors.slate800, fontSize: 24, fontWeight: FontWeight.w900)),
              if (unit.isNotEmpty) ...[
                const SizedBox(width: 4),
                Text(unit, style: const TextStyle(color: AppColors.slate500, fontSize: 14, fontWeight: FontWeight.w600)),
              ],
            ],
          ),
        ],
      ),
    );
  }
}

class _CareTeamCard extends StatelessWidget {
  final String doctorName;
  const _CareTeamCard({required this.doctorName});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        gradient: const LinearGradient(colors: [Color(0xFF0369A1), Color(0xFF075985)]),
        borderRadius: BorderRadius.circular(24),
        boxShadow: AppDesign.cardShadow,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text("YOUR DOCTOR", style: TextStyle(color: Color(0xFFBAE6FD), fontSize: 12, fontWeight: FontWeight.w900, letterSpacing: 1)),
          const SizedBox(height: 8),
          Text(doctorName, style: const TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.w900)),
          const SizedBox(height: 4),
          const Text("Monitoring your health 24/7", style: TextStyle(color: Color(0xFFE0F2FE), fontSize: 15, fontWeight: FontWeight.w500)),
          const SizedBox(height: 20),
          MurafikButton(
            label: "Send Message",
            onPressed: () {},
            backgroundColor: Colors.white,
            textColor: const Color(0xFF0369A1),
            isFullWidth: false,
            icon: const Icon(Icons.chat_bubble_outline_rounded, size: 20),
          ),
        ],
      ),
    );
  }
}

class _EmergencyOverlay extends StatelessWidget {
  final bool isCalled;
  final VoidCallback onCall;
  final VoidCallback onCancel;

  const _EmergencyOverlay({required this.isCalled, required this.onCall, required this.onCancel});

  @override
  Widget build(BuildContext context) {
    return Container(
      color: Colors.black.withOpacity(0.8),
      alignment: Alignment.center,
      padding: const EdgeInsets.all(32),
      child: MurafikCard(
        radius: 32,
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (!isCalled) ...[
              Container(
                width: 80,
                height: 80,
                decoration: const BoxDecoration(color: Color(0xFFFEE2E2), shape: BoxShape.circle),
                child: const Icon(Icons.phone_in_talk_rounded, color: Color(0xFFDC2626), size: 40),
              ),
              const SizedBox(height: 24),
              const Text("Call Emergency?", style: TextStyle(fontSize: 24, fontWeight: FontWeight.w900)),
              const SizedBox(height: 12),
              const Text(
                "Your doctor and emergency services will be notified immediately.",
                textAlign: TextAlign.center,
                style: TextStyle(color: AppColors.slate600, fontSize: 16),
              ),
              const SizedBox(height: 32),
              MurafikButton(label: "YES, CALL NOW", onPressed: onCall, backgroundColor: const Color(0xFFDC2626)),
              const SizedBox(height: 12),
              MurafikButton(label: "Cancel", onPressed: onCancel, backgroundColor: AppColors.slate100, textColor: AppColors.slate700),
            ] else ...[
              const Icon(Icons.check_circle_rounded, color: Color(0xFF059669), size: 80),
              const SizedBox(height: 24),
              const Text("Help is on the way!", style: TextStyle(fontSize: 24, fontWeight: FontWeight.w900)),
              const SizedBox(height: 12),
              const Text(
                "Medical staff has been notified and will arrive shortly.",
                textAlign: TextAlign.center,
                style: TextStyle(color: AppColors.slate600, fontSize: 16),
              ),
            ],
          ],
        ),
      ),
    );
  }
}