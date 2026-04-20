import 'package:flutter/material.dart';
import '../../core/constants/app_design.dart';
import '../../models/sensor_reading_model.dart';
import '../components/themed_widgets.dart';

class SensorCard extends StatelessWidget {
  final SensorReadingModel reading;
  
  const SensorCard({super.key, required this.reading});

  @override
  Widget build(BuildContext context) {
    final Color accentColor = reading.hasAlert ? AppColors.destructive : AppColors.sky600;
    final Color bgColor = reading.hasAlert ? AppColors.destructive.withOpacity(0.05) : Colors.white;

    return MurafikCard(
      padding: const EdgeInsets.all(20),
      color: bgColor,
      border: reading.hasAlert ? Border.all(color: AppColors.destructive.withOpacity(0.3), width: 1.5) : null,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: accentColor.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Icon(
                  reading.hasAlert ? Icons.warning_amber_rounded : Icons.sensors_rounded,
                  color: accentColor,
                  size: 20,
                ),
              ),
              if (reading.hasAlert)
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: AppColors.destructive,
                    borderRadius: BorderRadius.circular(4),
                  ),
                  child: const Text(
                    "ALERT",
                    style: TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold),
                  ),
                ),
            ],
          ),
          const Spacer(),
          Text(
            reading.sensorName,
            style: AppTypography.bodyMedium.copyWith(color: AppColors.slate400),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
          const SizedBox(height: 4),
          Row(
            crossAxisAlignment: CrossAxisAlignment.baseline,
            textBaseline: TextBaseline.alphabetic,
            children: [
              Text(
                reading.value.toStringAsFixed(1),
                style: TextStyle(
                  fontWeight: FontWeight.w700,
                  fontSize: 32,
                  color: reading.hasAlert ? AppColors.destructive : AppColors.primary,
                  letterSpacing: -1,
                ),
              ),
              const SizedBox(width: 4),
              Text(
                reading.unit,
                style: AppTypography.caption.copyWith(fontWeight: FontWeight.w600),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
