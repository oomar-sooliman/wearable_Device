class AlertModel {
  final int alertId;
  final int sensorId;
  final String sensorName;
  final double currentValue;
  final double? minNormal;
  final double? maxNormal;
  final String alertType;
  final DateTime createdAt;
  final int patientId;
  final String patientName;
  final bool isSeen;
  final String? severity;
  final double? value;
  final String? unit;
  final double? threshold;
  final DateTime? timeStamp;

  AlertModel({
    required this.alertId,
    required this.sensorId,
    required this.sensorName,
    required this.currentValue,
    this.minNormal,
    this.maxNormal,
    required this.alertType,
    required this.createdAt,
    required this.patientId,
    required this.patientName,
    this.isSeen = false,
    this.severity,
    this.value,
    this.unit,
    this.threshold,
    this.timeStamp,
  });

  AlertModel copyWith({
    bool? isSeen,
    String? severity,
    double? value,
    String? unit,
    double? threshold,
    DateTime? timeStamp,
  }) {
    return AlertModel(
      alertId: alertId,
      sensorId: sensorId,
      sensorName: sensorName,
      currentValue: currentValue,
      minNormal: minNormal,
      maxNormal: maxNormal,
      alertType: alertType,
      createdAt: createdAt,
      patientId: patientId,
      patientName: patientName,
      isSeen: isSeen ?? this.isSeen,
      severity: severity ?? this.severity,
      value: value ?? this.value,
      unit: unit ?? this.unit,
      threshold: threshold ?? this.threshold,
      timeStamp: timeStamp ?? this.timeStamp,
    );
  }

  factory AlertModel.fromJson(Map<String, dynamic> json) {
    return AlertModel(
      alertId: json['alertId'] as int,
      sensorId: json['sensorId'] as int,
      sensorName: json['sensorName'] as String,
      currentValue: (json['currentValue'] as num).toDouble(),
      minNormal: json['minNormal'] != null ? (json['minNormal'] as num).toDouble() : null,
      maxNormal: json['maxNormal'] != null ? (json['maxNormal'] as num).toDouble() : null,
      alertType: json['alertType'] as String,
      createdAt: _parseDateTime(json['createdAt']),
      patientId: json['patientId'] as int,
      patientName: json['patientName'] as String,
      isSeen: json['isSeen'] as bool? ?? false,
      severity: json['severity'] as String?,
      value: json['value'] != null ? (json['value'] as num).toDouble() : null,
      unit: json['unit'] as String?,
      threshold: json['threshold'] != null ? (json['threshold'] as num).toDouble() : null,
      timeStamp: _parseDateTime(json['timeStamp']),
    );
  }

  static DateTime _parseDateTime(dynamic value) {
    if (value == null) return DateTime.now();
    if (value is DateTime) return value;
    if (value is String) return DateTime.parse(value);
    return DateTime.now();
  }

  Map<String, dynamic> toJson() {
    return {
      'alertId': alertId,
      'sensorId': sensorId,
      'sensorName': sensorName,
      'currentValue': currentValue,
      'minNormal': minNormal,
      'maxNormal': maxNormal,
      'alertType': alertType,
      'createdAt': createdAt.toIso8601String(),
      'patientId': patientId,
      'patientName': patientName,
      'isSeen': isSeen,
      if (severity != null) 'severity': severity,
      if (value != null) 'value': value,
      if (unit != null) 'unit': unit,
      if (threshold != null) 'threshold': threshold,
      if (timeStamp != null) 'timeStamp': timeStamp?.toIso8601String(),
    };
  }
}
