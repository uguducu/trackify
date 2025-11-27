namespace LogMonitoring.Domain.Entities;

public class LogSource
{
    public Guid Id { get; set; }
    public required string ProjectName { get; set; }
    public required string EncryptedConnectionString { get; set; }
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; }
    public required string CreatedBy { get; set; }
}
