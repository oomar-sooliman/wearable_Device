import 'dart:math';
import 'package:flutter/material.dart';
import '../../core/constants/app_design.dart';

class HistoricalChart extends StatelessWidget {
  final List<double> data;
  final Color color;
  final String label;
  final double height;

  const HistoricalChart({
    super.key,
    required this.data,
    required this.color,
    required this.label,
    this.height = 150,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(label, style: const TextStyle(color: AppColors.slate600, fontSize: 13, fontWeight: FontWeight.bold)),
            Text(
              "${data.last.toStringAsFixed(1)} (Last)",
              style: TextStyle(color: color, fontSize: 13, fontWeight: FontWeight.bold),
            ),
          ],
        ),
        const SizedBox(height: 12),
        Container(
          height: height,
          width: double.infinity,
          padding: const EdgeInsets.symmetric(vertical: 8),
          child: CustomPaint(
            painter: _LineChartPainter(data, color),
          ),
        ),
      ],
    );
  }
}

class _LineChartPainter extends CustomPainter {
  final List<double> data;
  final Color color;

  _LineChartPainter(this.data, this.color);

  @override
  void paint(Canvas canvas, Size size) {
    if (data.length < 2) return;

    final paint = Paint()
      ..color = color
      ..strokeWidth = 3
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    final fillPaint = Paint()
      ..shader = LinearGradient(
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
        colors: [color.withOpacity(0.3), color.withOpacity(0.0)],
      ).createShader(Rect.fromLTWH(0, 0, size.width, size.height));

    final path = Path();
    final fillPath = Path();

    final maxVal = data.reduce(max);
    final minVal = data.reduce(min);
    final range = (maxVal - minVal) == 0 ? 1.0 : (maxVal - minVal);
    
    // Padding for better look
    final drawingHeight = size.height * 0.8;
    final topPadding = size.height * 0.1;

    final double stepX = size.width / (data.length - 1);

    for (int i = 0; i < data.length; i++) {
      final double x = i * stepX;
      final double normalizedY = (data[i] - minVal) / range;
      final double y = size.height - (normalizedY * drawingHeight + topPadding);

      if (i == 0) {
        path.moveTo(x, y);
        fillPath.moveTo(x, size.height);
        fillPath.lineTo(x, y);
      } else {
        // Curve calculation (simple Bezier)
        final prevX = (i - 1) * stepX;
        final prevNormalizedY = (data[i - 1] - minVal) / range;
        final prevY = size.height - (prevNormalizedY * drawingHeight + topPadding);
        
        path.cubicTo(
          prevX + stepX / 2, prevY,
          x - stepX / 2, y,
          x, y,
        );
        fillPath.cubicTo(
          prevX + stepX / 2, prevY,
          x - stepX / 2, y,
          x, y,
        );
      }

      if (i == data.length - 1) {
        fillPath.lineTo(x, size.height);
        fillPath.close();
      }
    }

    canvas.drawPath(fillPath, fillPaint);
    canvas.drawPath(path, paint);
    
    // Draw dots for specific points (max/min)
    final dotPaint = Paint()..color = Colors.white;
    final dotStrokePaint = Paint()..color = color..strokeWidth = 2..style = PaintingStyle.stroke;
    
    for (int i = 0; i < data.length; i++) {
      if (data[i] == maxVal || data[i] == minVal) {
        final double x = i * stepX;
        final double normalizedY = (data[i] - minVal) / range;
        final double y = size.height - (normalizedY * drawingHeight + topPadding);
        canvas.drawCircle(Offset(x, y), 4, dotPaint);
        canvas.drawCircle(Offset(x, y), 4, dotStrokePaint);
      }
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => true;
}
