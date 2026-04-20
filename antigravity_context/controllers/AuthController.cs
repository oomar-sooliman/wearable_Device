using Device.Core.Auth_Dtos;
using Device.Core.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Wearable_Device.DTOs;

namespace Wearable_Device.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        
        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }
        
 
        /// Register a new user (requires admin approval)
 
        /// <param name="request">Registration details</param>
        /// <returns>Registration result</returns>
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
            
            var result = await _authService.RegisterAsync(request);
            
            if (!result.Success)
                return BadRequest(result);
            
            return Ok(result);
        }
        
 
        /// Login with email and password
 
        /// <param name="request">Login credentials</param>
        /// <returns>JWT tokens if successful</returns>
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
            
            var result = await _authService.LoginAsync(request);
            
            if (!result.Success)
                return Unauthorized(result);
            
            return Ok(result);
        }
        
 
        /// Refresh access token using refresh token
 
        /// <param name="request">Refresh token</param>
        /// <returns>New JWT tokens</returns>
        [HttpPost("refresh")]
        public async Task<IActionResult> RefreshToken([FromBody] RefreshTokenRequest request)
        {
            if (string.IsNullOrEmpty(request.RefreshToken))
                return BadRequest(new { message = "Refresh token is required" });
            
            var result = await _authService.RefreshTokenAsync(request.RefreshToken);
            
            if (!result.Success)
                return Unauthorized(result);
            
            return Ok(result);
        }
        
 
        /// Revoke refresh token (logout)
 
        /// <param name="request">Refresh token to revoke</param>
        /// <returns>Success status</returns>
        [HttpPost("revoke")]
        [Authorize]
        public async Task<IActionResult> RevokeToken([FromBody] RefreshTokenRequest request)
        {
            if (string.IsNullOrEmpty(request.RefreshToken))
                return BadRequest(new { message = "Refresh token is required" });
            
            var result = await _authService.RevokeTokenAsync(request.RefreshToken);
            
            if (!result)
                return BadRequest(new { message = "Invalid refresh token" });
            
            return Ok(new { message = "Token revoked successfully. You have been logged out." });
        }
        
 
        /// Get current authenticated user information
 
        /// <returns>Current user details</returns>
        [HttpGet("me")]
        [Authorize]
        public async Task<IActionResult> GetCurrentUser()
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            
            if (string.IsNullOrEmpty(userId))
                return Unauthorized(new { message = "Invalid token" });
            
            var user = await _authService.GetCurrentUserAsync(userId);
            
            if (user == null)
                return NotFound(new { message = "User not found" });
            
            return Ok(new
            {
                id = user.Id,
                username = user.Username,
                email = user.Email,
                role = user.Role,
                isActive = user.IsActive,
                patientId = user.PatientId,
                doctorId = user.DoctorId,
                supervisorId = user.SupervisorId,
                lastLogin = user.LastLogin
            });
        }
    }
    
 
}
