class SensorModel {
  final String name;
  final String unit;
  final int deviceId;
  final double? minValue;
  final double? maxValue;

  SensorModel({
    required this.name,
    required this.unit,
    required this.deviceId,
    this.minValue,
    this.maxValue,
  });

  factory SensorModel.fromJson(Map<String, dynamic> json) {
    return SensorModel(
      name: json['name'] as String,
      unit: json['unit'] as String,
      deviceId: json['deviceId'] as int,
      minValue: json['minValue'] != null ? (json['minValue'] as num).toDouble() : null,
      maxValue: json['maxValue'] != null ? (json['maxValue'] as num).toDouble() : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'name': name,
      'unit': unit,
      'deviceId': deviceId,
      if (minValue != null) 'minValue': minValue,
      if (maxValue != null) 'maxValue': maxValue,
    };
  }
}
