namespace Wearable_Device.DTOs
{
    public class AlertDto
    {
        public int AlertId { get; set; }
        public int SensorId { get; set; }
        public string SensorName { get; set; }
        public double CurrentValue { get; set; }
        public string AlertType { get; set; }
        public DateTime CreatedAt { get; set; }
        public int PatientId { get; set; }
        public string PatientName { get; set; }
    }
}
