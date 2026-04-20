namespace Wearable_Device.DTOs
{
    public class SensorDto
    {
        public string Name { get; set; }
        public string Unit { get; set; }
        public int DeviceId { get; set; }
        public double? MinValue { get; set; }
        public double? MaxValue { get; set; }
    }
}
