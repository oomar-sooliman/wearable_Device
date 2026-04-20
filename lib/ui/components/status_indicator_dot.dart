import 'package:flutter/material.dart';
import '../../services/signalr_service.dart';

class StatusIndicatorDot extends StatelessWidget {
  final SignalRStatus status;
  
  const StatusIndicatorDot({super.key, required this.status});

  @override
  Widget build(BuildContext context) {
    Color dotColor;
    String statusText;

    switch (status) {
      case SignalRStatus.connected:
        dotColor = Colors.green;
        statusText = 'Live';
        break;
      case SignalRStatus.connecting:
      case SignalRStatus.reconnecting:
        dotColor = Colors.orange;
        statusText = 'Hooking...';
        break;
      case SignalRStatus.disconnected:
      default:
        dotColor = Colors.red;
        statusText = 'Offline';
        break;
    }

    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 8,
          height: 8,
          decoration: BoxDecoration(
            color: dotColor,
            shape: BoxShape.circle,
            boxShadow: [
              BoxShadow(
                color: dotColor.withOpacity(0.4),
                blurRadius: 4,
                spreadRadius: 1,
              )
            ],
          ),
        ),
        const SizedBox(width: 6),
        Text(
          statusText,
          style: TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w600,
            color: Colors.grey.shade700,
          ),
        ),
      ],
    );
  }
}
