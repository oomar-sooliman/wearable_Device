using Device.Core.Auth_Dtos;
using Device.Core.Models;
using Device.Core.Services;
using Device.Core.Settings;
using Device.Repository.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using System.Security.Cryptography;
using System.Text;

namespace Device.Service.Services
{
    public class AuthService : IAuthService
    {
        private readonly DeviceDbcontext _context;
        private readonly ITokenService _tokenService;
        private readonly JwtSettings _jwtSettings;
        
        public AuthService(
            DeviceDbcontext context,
            ITokenService tokenService,
            IOptions<JwtSettings> jwtSettings)
        {
            _context = context;
            _tokenService = tokenService;
            _jwtSettings = jwtSettings.Value;
        }
        
        public async Task<AuthResponse> LoginAsync(LoginRequest request)
        {
            // Find user by email
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == request.Email);
            
            if (user == null || !VerifyPassword(request.Password, user.PasswordHash))
            {
                return new AuthResponse
                {
                    Success = false,
                    Message = "Invalid email or password"
                };
            }
            
            // Check if account is active (approved by admin)
            if (!user.IsActive)
            {
                return new AuthResponse
                {
                    Success = false,
                    Message = "Your account is pending approval by an administrator. Please wait for approval or contact support."
                };
            }
            
            // Generate tokens
            var accessToken = _tokenService.GenerateAccessToken(user);
            var refreshToken = _tokenService.GenerateRefreshToken();
            
            // Update user with new refresh token
            user.RefreshToken = refreshToken;
            user.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(_jwtSettings.RefreshTokenExpirationInDays);
            user.LastLogin = DateTime.UtcNow;
            
            await _context.SaveChangesAsync();
            
            return new AuthResponse
            {
                Success = true,
                Message = "Login successful",
                AccessToken = accessToken,
                RefreshToken = refreshToken,
                ExpiresAt = DateTime.UtcNow.AddMinutes(_jwtSettings.ExpirationInMinutes),
                User = MapToUserDto(user)
            };
        }
        
        public async Task<AuthResponse> RegisterAsync(RegisterRequest request)
        {
            // Check if email already exists
            if (await _context.Users.AnyAsync(u => u.Email == request.Email))
            {
                return new AuthResponse
                {
                    Success = false,
                    Message = "Email already exists"
                };
            }
            
            // Validate role-specific requirements
            if (!ValidateRoleRequirements(request))
            {
                return new AuthResponse
                {
                    Success = false,
                    Message = $"Invalid role configuration. {request.Role} role requires the corresponding ID (PatientId, DoctorId, or SupervisorId)."
                };
            }
            
            // Create new user
            var user = new User
            {
                Username = request.Username,
                Email = request.Email,
                PasswordHash = HashPassword(request.Password),
                Role = request.Role,
                IsActive = false, // Requires admin approval
                IsEmailConfirmed = false,
                PatientId = request.PatientId,
                DoctorId = request.DoctorId,
                SupervisorId = request.SupervisorId,
                CreatedAt = DateTime.UtcNow
            };
            
            _context.Users.Add(user);
            await _context.SaveChangesAsync();
            
            return new AuthResponse
            {
                Success = true,
                Message = "Registration successful! Your account is pending approval by an administrator. You will be notified once approved.",
                AccessToken = null,
                RefreshToken = null,
                ExpiresAt = DateTime.MinValue,
                User = MapToUserDto(user)
            };
        }
        
        public async Task<AuthResponse> RefreshTokenAsync(string refreshToken)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.RefreshToken == refreshToken);
            
            if (user == null || user.RefreshTokenExpiryTime <= DateTime.UtcNow)
            {
                return new AuthResponse
                {
                    Success = false,
                    Message = "Invalid or expired refresh token"
                };
            }
            
            if (!user.IsActive)
            {
                return new AuthResponse
                {
                    Success = false,
                    Message = "Account is not active"
                };
            }
            
            // Generate new tokens
            var newAccessToken = _tokenService.GenerateAccessToken(user);
            var newRefreshToken = _tokenService.GenerateRefreshToken();
            
            // Update refresh token
            user.RefreshToken = newRefreshToken;
            user.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(_jwtSettings.RefreshTokenExpirationInDays);
            
            await _context.SaveChangesAsync();
            
            return new AuthResponse
            {
                Success = true,
                Message = "Token refreshed successfully",
                AccessToken = newAccessToken,
                RefreshToken = newRefreshToken,
                ExpiresAt = DateTime.UtcNow.AddMinutes(_jwtSettings.ExpirationInMinutes),
                User = MapToUserDto(user)
            };
        }
        
        public async Task<bool> RevokeTokenAsync(string refreshToken)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.RefreshToken == refreshToken);
            
            if (user == null)
                return false;
            
            // Clear refresh token
            user.RefreshToken = null;
            user.RefreshTokenExpiryTime = null;
            
            await _context.SaveChangesAsync();
            return true;
        }
        
        public async Task<User> GetCurrentUserAsync(string userId)
        {
            return await _context.Users
                .Include(u => u.Patient)
                .Include(u => u.Doctor)
                .Include(u => u.Supervisor)
                .FirstOrDefaultAsync(u => u.Id == int.Parse(userId));
        }
        
        // ==================== Helper Methods ====================
        
        private bool ValidateRoleRequirements(RegisterRequest request)
        {
            return request.Role switch
            {
                "Patient" => request.PatientId.HasValue,
                "Doctor" => request.DoctorId.HasValue,
                "Supervisor" => request.SupervisorId.HasValue,
                "Admin" => true, // Admin doesn't need specific IDs
                _ => false
            };
        }
        
        private string HashPassword(string password)
        {
            using var sha256 = SHA256.Create();
            var bytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
            return Convert.ToBase64String(bytes);
        }
        
        private bool VerifyPassword(string password, string hash)
        {
            return HashPassword(password) == hash;
        }
        
        private UserDto MapToUserDto(User user)
        {
            return new UserDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                Role = user.Role,
                IsActive = user.IsActive,
                PatientId = user.PatientId,
                DoctorId = user.DoctorId,
                SupervisorId = user.SupervisorId
            };
        }
    }
}
