import 'package:dio/dio.dart';
import 'auth_interceptor.dart';
import '../storage/token_storage.dart';
import '../constants/api_constants.dart';
import '../errors/api_exceptions.dart';

class BaseApiService {
  final Dio dio;
  final TokenStorage tokenStorage;

  BaseApiService({
    required this.tokenStorage,
    Dio? dioOverride,
  }) : dio = dioOverride ??
            Dio(
              BaseOptions(
                baseUrl: ApiConstants.baseUrl,
                connectTimeout: const Duration(seconds: 30),
                receiveTimeout: const Duration(seconds: 30),
                headers: const {
                  'Content-Type': 'application/json',
                  'Accept': 'application/json',
                },
              ),
            ) {
    _setupInterceptors();
  }

  void _setupInterceptors() {
    if (!dio.interceptors.any((i) => i is AuthInterceptor)) {
      dio.interceptors.add(
        AuthInterceptor(
          tokenStorage: tokenStorage,
          dio: dio,
        ),
      );
    }
  }

  Exception _handleDioError(DioException error) {
    if (error.type == DioExceptionType.connectionTimeout ||
        error.type == DioExceptionType.receiveTimeout ||
        error.type == DioExceptionType.sendTimeout ||
        error.type == DioExceptionType.connectionError) {
      return NetworkException();
    }

    final response = error.response;

    if (response == null) {
      return ApiException(
        message: error.message ?? 'Unknown network error',
      );
    }

    final statusCode = response.statusCode;
    final data = response.data;

    if (data is Map<String, dynamic>) {
      switch (statusCode) {
        case 400:
          return BadRequestException(
            message: data['message'] ?? 'Bad Request',
            details: data['details']?.toString(),
          );

        case 401:
          return UnauthorizedException(
            message: data['message'] ?? 'Unauthorized',
          );

        case 403:
          return ForbiddenException(
            message: data['message'] ?? 'Forbidden',
          );

        case 404:
          return NotFoundException(
            message: data['message'] ?? 'Not Found',
          );

        case 500:
          return ServerException(
            message: data['message'] ?? 'Server Error',
          );
      }

      return ApiException.fromJson(data, statusCode);
    }

    return ApiException(
      message: 'Unexpected error occurred',
      statusCode: statusCode,
    );
  }

  Future<dynamic> get(String path,
      {Map<String, dynamic>? queryParameters}) async {
    try {
      final res = await dio.get(path, queryParameters: queryParameters);
      return res.data;
    } on DioException catch (e) {
      throw _handleDioError(e);
    }
  }

  Future<dynamic> post(String path,
      {dynamic data, Map<String, dynamic>? queryParameters}) async {
    try {
      final res = await dio.post(
        path,
        data: data,
        queryParameters: queryParameters,
      );
      return res.data;
    } on DioException catch (e) {
      throw _handleDioError(e);
    }
  }

  Future<dynamic> put(String path,
      {dynamic data, Map<String, dynamic>? queryParameters}) async {
    try {
      final res = await dio.put(
        path,
        data: data,
        queryParameters: queryParameters,
      );
      return res.data;
    } on DioException catch (e) {
      throw _handleDioError(e);
    }
  }

  Future<dynamic> delete(String path,
      {dynamic data, Map<String, dynamic>? queryParameters}) async {
    try {
      final res = await dio.delete(
        path,
        data: data,
        queryParameters: queryParameters,
      );
      return res.data;
    } on DioException catch (e) {
      throw _handleDioError(e);
    }
  }
}