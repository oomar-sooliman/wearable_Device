import '../../core/network/base_api_service.dart';
import '../../core/constants/api_constants.dart';
import '../../core/mock/mock_data.dart';
import '../../models/auth_response_model.dart';
import '../../models/user_model.dart';

import '../../models/create_user_model.dart';

class AuthRepository {
  final BaseApiService apiService;

  AuthRepository({required this.apiService});

  Future<AuthResponseModel> login(String email, String password) async {
    if (ApiConstants.useMock) {
      // Simulate network delay
      await Future.delayed(const Duration(milliseconds: 500));
      return MockData.mockAuthResponse;
    }

    final response = await apiService.post(
      ApiConstants.login,
      data: {
        'email': email,
        'password': password,
      },
    );
    return AuthResponseModel.fromJson(response);
  }

  Future<AuthResponseModel> register(CreateUserModel userData) async {
    if (ApiConstants.useMock) {
      return MockData.mockAuthResponse;
    }

    final response = await apiService.post(
      ApiConstants.register,
      data: userData.toJson(),
    );
    return AuthResponseModel.fromJson(response);
  }

  Future<AuthResponseModel> refresh(String refreshToken) async {
    if (ApiConstants.useMock) {
      return MockData.mockAuthResponse;
    }

    final response = await apiService.post(
      ApiConstants.refresh,
      data: {
        'refreshToken': refreshToken,
      },
    );
    return AuthResponseModel.fromJson(response);
  }

  Future<void> revoke(String refreshToken) async {
    if (ApiConstants.useMock) return;

    await apiService.post(
      ApiConstants.revoke,
      data: {
        'refreshToken': refreshToken,
      },
    );
  }

  Future<UserModel> getCurrentUser() async {
    if (ApiConstants.useMock) {
      return MockData.mockUser;
    }

    final response = await apiService.get(ApiConstants.me);
    return UserModel.fromJson(response);
  }
}
