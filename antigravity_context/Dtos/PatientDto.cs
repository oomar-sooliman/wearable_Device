using Device.Core.Models;

namespace Wearable_Device.DTOs
{
    public class PatientDto
    {
        public int PatientId { get; set; }
        public string Name { get; set; }
        public int Age { get; set; }
        public string Gender { get; set; }
        public string Address { get; set; }
        public string Phone { get; set; }
        public string? DeviceSerial { get; set; }
        public string DoctorName { get; set; }
        public List<SupervisorDto> supervisors { get; set; }
    }
}
