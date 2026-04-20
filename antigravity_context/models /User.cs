using Talabat.Core;

namespace Device.Core.Models
{
    public class User : BaseEntity
    {
        public string Username { get; set; }
        public string Email { get; set; }
        public string PasswordHash { get; set; }
        public string Role { get; set; } // "Patient", "Doctor", "Supervisor", "Admin"
        
        // Account Status
        public bool IsActive { get; set; } = false; // Requires admin approval
        public bool IsEmailConfirmed { get; set; } = false;
        public DateTime? ApprovedAt { get; set; }
        public int? ApprovedBy { get; set; } // Admin User Id who approved
        
        // Foreign Keys - Optional based on role
        public int? PatientId { get; set; }
        public Patient Patient { get; set; }
        
        public int? DoctorId { get; set; }
        public Doctor Doctor { get; set; }
        
        public int? SupervisorId { get; set; }
        public Supervisor Supervisor { get; set; }
        
        // Token Management
        public string? RefreshToken { get; set; }
        public DateTime? RefreshTokenExpiryTime { get; set; }
        
        // Audit Fields
        public DateTime? CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? LastLogin { get; set; }
        public string? CreatedBy { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public string? UpdatedBy { get; set; }
    }
}
