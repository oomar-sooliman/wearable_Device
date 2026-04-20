namespace Wearable_Device.DTOs
{
    public class SensorReadingResponseDto
    {
        public string PatientName { get; set; }
        public int ReadingId { get; set; }
        public int SensorId { get; set; }
        public string SensorName { get; set; }
        public string Unit { get; set; }
        public double Value { get; set; }
        public DateTime TimeStamp { get; set; }
        public bool HasAlert { get; set; }
        public string? AlertType { get; set; }
    }
}
