import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/constants/app_design.dart';
import '../../core/state/realtime_context.dart';
import '../../models/alert_model.dart';

class MobileLayout extends StatefulWidget {
  final Widget body;
  final int selectedIndex;
  final Function(int) onItemTapped;

  const MobileLayout({
    super.key,
    required this.body,
    required this.selectedIndex,
    required this.onItemTapped,
  });

  @override
  State<MobileLayout> createState() => _MobileLayoutState();
}

class _MobileLayoutState extends State<MobileLayout> {
  bool _showAlertBanner = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.slate50,
      body: Stack(
        children: [
          // Main Body
          Positioned.fill(
            child: Column(
              children: [
                Expanded(child: widget.body),
                // Bottom Padding for Nav Bar
                const SizedBox(height: 80),
              ],
            ),
          ),

          // Sticky Alert Banner
          Selector<RealtimeContext, List<AlertModel>>(
            selector: (_, context) => context.activeAlerts,
            builder: (context, alerts, child) {
              final unreadCritical = alerts.where((a) => a.severity == 'Critical' && !a.isSeen).toList();
              final unreadWarning = alerts.where((a) => a.severity == 'Warning' && !a.isSeen).toList();

              if (!_showAlertBanner || (unreadCritical.isEmpty && unreadWarning.isEmpty)) {
                return const SizedBox.shrink();
              }

              final isCritical = unreadCritical.isNotEmpty;
              final alert = isCritical ? unreadCritical.first : unreadWarning.first;

              return Positioned(
                top: 0,
                left: 0,
                right: 0,
                child: SafeArea(
                  child: Container(
                    margin: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: isCritical ? AppColors.destructive : Colors.orange,
                      borderRadius: BorderRadius.circular(AppDesign.radius),
                      boxShadow: AppDesign.cardShadow,
                    ),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                      child: Row(
                        children: [
                          Icon(
                            isCritical ? Icons.warning_amber_rounded : Icons.info_outline,
                            color: Colors.white,
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Text(
                                  isCritical ? 'CRITICAL ALERT' : 'WARNING',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontWeight: FontWeight.bold,
                                    fontSize: 12,
                                  ),
                                ),
                                Text(
                                  '${alert.patientName}: ${alert.alertType}',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 14,
                                  ),
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ],
                            ),
                          ),
                          IconButton(
                            icon: const Icon(Icons.close, color: Colors.white, size: 20),
                            onPressed: () => setState(() => _showAlertBanner = false),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              );
            },
          ),

          // Bottom Navigation Bar
          Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            child: Container(
              height: 80,
              decoration: BoxDecoration(
                color: Colors.white,
                border: Border(
                  top: BorderSide(color: AppColors.slate200, width: 1),
                ),
              ),
              child: SafeArea(
                top: false,
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceAround,
                  children: [
                    _buildNavItem(0, Icons.home_rounded, 'Home'),
                    _buildNavItem(1, Icons.notifications_rounded, 'Alerts'),
                    _buildNavItem(2, Icons.person_rounded, 'Profile'),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildNavItem(int index, IconData icon, String label) {
    final isSelected = widget.selectedIndex == index;
    return InkWell(
      onTap: () => widget.onItemTapped(index),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(
            icon,
            color: isSelected ? AppColors.sky600 : AppColors.slate400,
          ),
          const SizedBox(height: 4),
          Text(
            label,
            style: TextStyle(
              fontSize: 12,
              fontWeight: isSelected ? FontWeight.w600 : FontWeight.w400,
              color: isSelected ? AppColors.sky600 : AppColors.slate400,
            ),
          ),
        ],
      ),
    );
  }
}
