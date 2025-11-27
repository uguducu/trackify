namespace LogMonitoring.Application.DTOs.LogSources;

public record CreateLogSourceRequest
{
    public required string ConnectionString { get; init; }
    public required string ProjectName { get; init; }
    public string? Description { get; init; }
}

public record LogSourceDto
{
    public required Guid Id { get; init; }
    public required string ProjectName { get; init; }
    public string? Description { get; init; }
    public required DateTime CreatedAt { get; init; }
    public required string CreatedBy { get; init; }
}

