import 'dart:async';
import 'package:dio/dio.dart';
import '../storage/token_storage.dart';
import '../constants/api_constants.dart';

class AuthInterceptor extends Interceptor {
  final TokenStorage tokenStorage;
  final Dio dio;

  static final StreamController<void> _authErrorController = StreamController<void>.broadcast();
  static Stream<void> get onAuthError => _authErrorController.stream;

  static Completer<void>? _refreshCompleter;

  AuthInterceptor({
    required this.tokenStorage,
    required this.dio,
  });

  // Allows other services (like SignalR) to wait for an ongoing refresh to complete
  static Future<void> waitForRefresh() async {
    if (_refreshCompleter != null) {
      await _refreshCompleter!.future;
    }
  }

  @override
  void onRequest(
      RequestOptions options, RequestInterceptorHandler handler) async {
    final isExcluded = options.path.contains(ApiConstants.login) ||
        options.path.contains(ApiConstants.register) ||
        options.path.contains(ApiConstants.refresh);

    if (!isExcluded) {
      // 1. Wait for any ongoing refresh to finish before sending ANY request
      if (_refreshCompleter != null) {
        await _refreshCompleter!.future;
      }

      // 2. Fetch the absolute latest token from storage
      final accessToken = await tokenStorage.getAccessToken();
      if (accessToken != null) {
        options.headers['Authorization'] = 'Bearer $accessToken';
      }
    }

    handler.next(options);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) async {
    final isAuthError = err.response?.statusCode == 401;
    final isExcluded = err.requestOptions.path.contains(ApiConstants.refresh) ||
        err.requestOptions.path.contains(ApiConstants.login);

    if (!isAuthError || isExcluded) {
      return handler.next(err);
    }

    try {
      // 1. Synchronize: Wait for ongoing refresh OR start a new one
      await _ensureRefresh();

      // 2. Retrieve the fresh token AFTER the refresh is confirmed complete
      final newAccessToken = await tokenStorage.getAccessToken();

      if (newAccessToken == null) {
        // If we still have no token after a refresh cycle, it's a fatal state
        _broadcastAuthError();
        return handler.next(err);
      }

      // 3. Retry with perfected headers
      final response = await _retryRequest(err.requestOptions, newAccessToken);
      return handler.resolve(response);
    } catch (_) {
      // If _ensureRefresh threw an error (meaning refresh failed), broadcaster will handle it
      return handler.next(err);
    }
  }

  Future<void> _ensureRefresh() async {
    if (_refreshCompleter != null) {
      return _refreshCompleter!.future;
    }

    _refreshCompleter = Completer<void>();

    try {
      final success = await _refreshToken();

      if (!success) {
        // PERMANENT FAILURE: Clear tokens and notify app
        await tokenStorage.clearTokens();
        _broadcastAuthError();
      }
      _refreshCompleter!.complete();
    } catch (e) {
      // If it's a 401 on the refresh itself, it's fatal
      if (e is DioException && (e.response?.statusCode == 401 || e.response?.statusCode == 400)) {
        await tokenStorage.clearTokens();
        _broadcastAuthError();
      }
      _refreshCompleter!.completeError(e);
    } finally {
      _refreshCompleter = null;
    }
  }

  void _broadcastAuthError() {
    if (!_authErrorController.isClosed) {
      _authErrorController.add(null);
    }
  }

  Future<Response<dynamic>> _retryRequest(
    RequestOptions options,
    String accessToken,
  ) {
    final newHeaders = Map<String, dynamic>.from(options.headers)
      ..['Authorization'] = 'Bearer $accessToken';

    return dio.fetch(options.copyWith(headers: newHeaders));
  }

  Future<bool> _refreshToken() async {
    final refreshToken = await tokenStorage.getRefreshToken();
    if (refreshToken == null) return false;

    final refreshDio = Dio(BaseOptions(
      baseUrl: ApiConstants.baseUrl,
      connectTimeout: const Duration(seconds: 15),
    ));

    try {
      final response = await refreshDio.post(
        ApiConstants.refresh,
        data: {'refreshToken': refreshToken},
      );

      if (response.statusCode == 200 && response.data['accessToken'] != null) {
        await tokenStorage.saveTokens(
          accessToken: response.data['accessToken'],
          refreshToken: response.data['refreshToken'] ?? refreshToken,
        );
        return true;
      }
      return false;
    } on DioException catch (e) {
      // Cascade the error so _ensureRefresh can decide if it's fatal
      throw e;
    } catch (e) {
      return false;
    }
  }
}