import 'package:flutter/material.dart';
import '../../../core/constants/app_design.dart';
import '../../../core/mock/mock_data.dart';
import '../../components/themed_widgets.dart';

class PatientsManagement extends StatefulWidget {
  const PatientsManagement({super.key});

  @override
  State<PatientsManagement> createState() => _PatientsManagementState();
}

class _PatientsManagementState extends State<PatientsManagement> {
  final _searchController = TextEditingController();
  String _searchQuery = "";

  @override
  Widget build(BuildContext context) {
    final patients = MockData.mockPatients.where((p) {
      final query = _searchQuery.toLowerCase();
      return p.name.toLowerCase().contains(query) || 
             (p.room?.toLowerCase().contains(query) ?? false) ||
             p.conditions.any((c) => c.toLowerCase().contains(query));
    }).toList();

    return Scaffold(
      backgroundColor: AppColors.background,
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text("Patients Management", style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: AppColors.slate800)),
            const SizedBox(height: 8),
            Text("Total Patients: ${MockData.mockPatients.length}", style: const TextStyle(color: AppColors.slate500)),
            const SizedBox(height: 24),

            // Search and Filters
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _searchController,
                    onChanged: (v) => setState(() => _searchQuery = v),
                    decoration: AppDesign.inputDecoration(hint: "Search by name, room or condition...", icon: Icons.search_rounded),
                  ),
                ),
                const SizedBox(width: 16),
                MurafikButton(
                  label: "Register Patient",
                  onPressed: () {},
                  icon: const Icon(Icons.add_rounded, color: Colors.white, size: 20),
                  isFullWidth: false,
                ),
              ],
            ),
            const SizedBox(height: 24),

            // Table Header (Desktop-ish feel)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
              decoration: const BoxDecoration(
                color: AppColors.slate100,
                borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
              ),
              child: const Row(
                children: [
                  Expanded(flex: 3, child: Text("PATIENT", style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12, color: AppColors.slate600))),
                  Expanded(flex: 2, child: Text("ROOM", style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12, color: AppColors.slate600))),
                  Expanded(flex: 2, child: Text("RISK STATUS", style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12, color: AppColors.slate600))),
                  Expanded(flex: 2, child: Text("VYTALS (HR/SpO2)", style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12, color: AppColors.slate600))),
                  SizedBox(width: 48),
                ],
              ),
            ),

            // Table Content
            Expanded(
              child: MurafikCard(
                padding: EdgeInsets.zero,
                radius: 0, // Fits under the header
                child: ListView.separated(
                  itemCount: patients.length,
                  separatorBuilder: (_, __) => const Divider(height: 1, color: AppColors.slate100),
                  itemBuilder: (context, index) {
                    final p = patients[index];
                    return Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                      child: Row(
                        children: [
                          Expanded(
                            flex: 3,
                            child: Row(
                              children: [
                                CircleAvatar(
                                  radius: 18,
                                  backgroundColor: AppColors.primary,
                                  child: Text(p.avatar, style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold)),
                                ),
                                const SizedBox(width: 12),
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(p.name, style: const TextStyle(fontWeight: FontWeight.bold, color: AppColors.slate800)),
                                    Text(p.conditions.join(", "), style: const TextStyle(color: AppColors.slate500, fontSize: 11)),
                                  ],
                                ),
                              ],
                            ),
                          ),
                          Expanded(flex: 2, child: Text(p.room ?? "Unassigned", style: const TextStyle(color: AppColors.slate700))),
                          Expanded(
                            flex: 2,
                            child: Row(
                              children: [
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                  decoration: BoxDecoration(
                                    color: p.riskLevel == 'critical' ? const Color(0xFFFEF2F2) : p.riskLevel == 'warning' ? const Color(0xFFFFFBEB) : const Color(0xFFECFDF5),
                                    borderRadius: BorderRadius.circular(10),
                                  ),
                                  child: Text(
                                    p.riskLevel.toUpperCase(),
                                    style: TextStyle(
                                      color: p.riskLevel == 'critical' ? Colors.red : p.riskLevel == 'warning' ? AppColors.amber700 : AppColors.emerald700,
                                      fontSize: 10,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Expanded(
                            flex: 2,
                            child: Text(
                              "${p.riskLevel == 'critical' ? 112 : 78} bpm / ${p.riskLevel == 'critical' ? 91 : 98}%",
                              style: const TextStyle(fontWeight: FontWeight.bold, color: AppColors.slate800),
                            ),
                          ),
                          IconButton(
                            icon: const Icon(Icons.more_vert_rounded, color: AppColors.slate400),
                            onPressed: () {},
                          ),
                        ],
                      ),
                    );
                  },
                ),
              ),
            ),
            
            // Table Footer (Custom radius)
            Container(
              height: 16,
              decoration: const BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.vertical(bottom: Radius.circular(16)),
                border: Border(top: BorderSide(color: AppColors.slate100)),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
