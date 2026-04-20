namespace Wearable_Device.DTOs
{
    public class CreateUserDto
    {
        public string Username { get; set; }
        public string Email { get; set; }
        public string Password { get; set; }
        public string Role { get; set; }
        public int? PatientId { get; set; }
        public int? DoctorId { get; set; }
        public int? SupervisorId { get; set; }
    }
}
