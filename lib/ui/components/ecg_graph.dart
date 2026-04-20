import 'dart:math' as math;
import 'package:flutter/material.dart';

class ECGGraph extends StatefulWidget {
  final Color color;
  final double height;
  final double speed;
  final double lineWidth;
  final Color gridColor;
  final Color? bgColor;

  const ECGGraph({
    super.key,
    this.color = const Color(0xFF0EA5E9),
    this.height = 80,
    this.speed = 1.5,
    this.lineWidth = 2,
    this.gridColor = const Color(0x2294A3B8),
    this.bgColor,
  });

  @override
  State<ECGGraph> createState() => _ECGGraphState();
}

class _ECGGraphState extends State<ECGGraph> with SingleTickerProviderStateMixin {
  late AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 60),
    )..repeat();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _controller,
      builder: (context, child) {
        return CustomPaint(
          size: Size(double.infinity, widget.height),
          painter: _ECGPainter(
            offset: _controller.value * widget.speed * 40, // Scale offset for movement
            color: widget.color,
            gridColor: widget.gridColor,
            bgColor: widget.bgColor,
            lineWidth: widget.lineWidth,
          ),
        );
      },
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }
}

class _ECGPainter extends CustomPainter {
  final double offset;
  final Color color;
  final Color gridColor;
  final Color? bgColor;
  final double lineWidth;

  _ECGPainter({
    required this.offset,
    required this.color,
    required this.gridColor,
    this.bgColor,
    required this.lineWidth,
  });

  static double _ecgValue(double t) {
    double tp = t % 1.0;
    if (tp < 0) tp += 1.0;

    // P wave
    if (tp < 0.13) {
      double x = (tp - 0.065) / 0.065;
      return 0.15 * math.exp(-x * x * 10);
    }
    // PQ segment
    if (tp < 0.20) return 0;
    // Q dip
    if (tp < 0.23) {
      double x = (tp - 0.20) / 0.03;
      return -0.18 * math.sin(x * math.pi);
    }
    // R spike
    if (tp < 0.28) {
      double x = (tp - 0.23) / 0.05;
      return math.sin(x * math.pi);
    }
    // S wave
    if (tp < 0.34) {
      double x = (tp - 0.28) / 0.06;
      return -0.28 * math.sin(x * math.pi);
    }
    // ST segment
    if (tp < 0.42) return 0;
    // T wave
    if (tp < 0.60) {
      double x = (tp - 0.51) / 0.09;
      return 0.32 * math.exp(-x * x * 6);
    }
    return 0;
  }

  @override
  void paint(Canvas canvas, Size size) {
    if (bgColor != null) {
      canvas.drawRect(Offset.zero & size, Paint()..color = bgColor!);
    }

    // Grid
    final gridPaint = Paint()
      ..color = gridColor
      ..strokeWidth = 0.5;
    
    int cols = 10;
    int rows = 4;
    for (int i = 0; i <= cols; i++) {
      double x = (i / cols) * size.width;
      canvas.drawLine(Offset(x, 0), Offset(x, size.height), gridPaint);
    }
    for (int i = 0; i <= rows; i++) {
      double y = (i / rows) * size.height;
      canvas.drawLine(Offset(0, y), Offset(size.width, y), gridPaint);
    }

    final wavePaint = Paint()
      ..color = color
      ..strokeWidth = lineWidth
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    final double mid = size.height / 2;
    final double amp = size.height * 0.38;
    const double cyclesVisible = 3.5;
    final double headX = (offset * (size.width / cyclesVisible)) % size.width;

    Path path = Path();
    bool started = false;

    for (double px = 0; px < size.width; px++) {
      const double eraseZone = 24.0;
      double distFromHead = px - headX;
      if (distFromHead < 0) distFromHead += size.width;

      if (distFromHead < eraseZone) {
        if (started) {
          canvas.drawPath(path, wavePaint);
          path = Path();
          started = false;
        }
        continue;
      }

      double t = offset - (size.width - px) / (size.width / cyclesVisible);
      double y = mid - _ecgValue(t) * amp;

      if (!started) {
        path.moveTo(px, y);
        started = true;
      } else {
        path.lineTo(px, y);
      }
    }
    canvas.drawPath(path, wavePaint);
  }

  @override
  bool shouldRepaint(covariant _ECGPainter oldDelegate) => oldDelegate.offset != offset;
}
