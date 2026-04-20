class SensorReadingModel {
  final String patientName;
  final int? patientId;
  final int readingId;
  final int sensorId;
  final String sensorName;
  final String unit;
  final double value;
  final DateTime timeStamp;
  final bool hasAlert;
  final String? alertType;

  SensorReadingModel({
    required this.patientName,
    this.patientId,
    required this.readingId,
    required this.sensorId,
    required this.sensorName,
    required this.unit,
    required this.value,
    required this.timeStamp,
    required this.hasAlert,
    this.alertType,
  });

  factory SensorReadingModel.fromJson(Map<String, dynamic> json) {
    return SensorReadingModel(
      patientName: json['patientName'] as String? ?? '',
      patientId: json['patientId'] as int?,
      readingId: json['readingId'] as int? ?? json['sensorReadingId'] as int? ?? 0,
      sensorId: json['sensorId'] as int,
      sensorName: json['sensorName'] as String? ?? '',
      unit: json['unit'] as String? ?? '',
      value: (json['value'] as num).toDouble(),
      timeStamp: DateTime.parse(json['timeStamp'] as String),
      hasAlert: json['hasAlert'] as bool? ?? false,
      alertType: json['alertType'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'patientName': patientName,
      'patientId': patientId,
      'readingId': readingId,
      'sensorId': sensorId,
      'sensorName': sensorName,
      'unit': unit,
      'value': value,
      'timeStamp': timeStamp.toIso8601String(),
      'hasAlert': hasAlert,
      if (alertType != null) 'alertType': alertType,
    };
  }
}
