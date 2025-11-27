namespace LogMonitoring.Domain.Entities;

public class LogFieldMappings
{
    public string Timestamp { get; set; } = "timestamp";
    public string Level { get; set; } = "level";
    public string Message { get; set; } = "message";
    public string? Logger { get; set; } = "logger";
    public string? User { get; set; } = "user";
    public string? IP { get; set; } = "ip";
    public string Technology { get; set; } = "technology";
    public string Title { get; set; } = "title";
    public string Description { get; set; } = "description";
    public string? Duration { get; set; } = "duration";
}
