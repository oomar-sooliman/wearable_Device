import 'package:flutter/material.dart';
import '../../models/alert_model.dart';
import 'package:intl/intl.dart';

class AlertTile extends StatelessWidget {
  final AlertModel alert;

  const AlertTile({super.key, required this.alert});

  @override
  Widget build(BuildContext context) {
    // Dynamic determination of High vs Low alert types mapped from DTO string bounds.
    final isHigh = alert.alertType.toUpperCase() == 'HIGH';
    final Color iconColor = isHigh ? Colors.red.shade700 : Colors.orange.shade700;
    final IconData iconData = isHigh ? Icons.arrow_upward_rounded : Icons.arrow_downward_rounded;

    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.grey.shade200),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.02),
            blurRadius: 4,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: isHigh ? Colors.red.shade50 : Colors.orange.shade50,
          child: Icon(iconData, color: iconColor),
        ),
        title: Text(
          alert.sensorName,
          style: const TextStyle(fontWeight: FontWeight.bold),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SizedBox(height: 4),
            Text(
              "Current: ${alert.currentValue.toStringAsFixed(1)} (Normal: ${alert.minNormal} - ${alert.maxNormal})",
              style: TextStyle(color: Colors.grey.shade700),
            ),
            const SizedBox(height: 4),
            Text(
              DateFormat('MMM dd, hh:mm a').format(alert.createdAt),
              style: const TextStyle(fontSize: 12, color: Colors.grey),
            ),
          ],
        ),
        isThreeLine: true,
      ),
    );
  }
}
