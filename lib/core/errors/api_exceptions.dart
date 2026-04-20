class ApiException implements Exception {
  final String message;
  final String? details;
  final int? statusCode;

  ApiException({
    required this.message,
    this.details,
    this.statusCode,
  });

  factory ApiException.fromJson(Map<String, dynamic> json, int? statusCode) {
    return ApiException(
      message: json['message'] ?? 'Unknown error occurred',
      details: json['details']?.toString(),
      statusCode: statusCode,
    );
  }

  @override
  String toString() {
    return 'ApiException(statusCode: $statusCode, message: $message, details: $details)';
  }
}

class UnauthorizedException extends ApiException {
  UnauthorizedException({String message = 'Unauthorized', String? details})
      : super(message: message, details: details, statusCode: 401);
}

class ForbiddenException extends ApiException {
  ForbiddenException({String message = 'Forbidden', String? details})
      : super(message: message, details: details, statusCode: 403);
}

class BadRequestException extends ApiException {
  BadRequestException({String message = 'Bad Request', String? details})
      : super(message: message, details: details, statusCode: 400);
}

class NotFoundException extends ApiException {
  NotFoundException({String message = 'Not Found', String? details})
      : super(message: message, details: details, statusCode: 404);
}

class ServerException extends ApiException {
  ServerException({String message = 'Internal Server Error', String? details})
      : super(message: message, details: details, statusCode: 500);
}

class NetworkException extends ApiException {
  NetworkException({String message = 'Network connection failed'})
      : super(message: message);
}
