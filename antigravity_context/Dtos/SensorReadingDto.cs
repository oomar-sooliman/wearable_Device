namespace Wearable_Device.DTOs
{
    public class SensorReadingDto
    {
        public int sensor_id { get; set; }
        public double reading { get; set; }
        public DateTime time { get; set; }
    }
}
