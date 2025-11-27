namespace LogMonitoring.Application.DTOs.Collections;

public record CollectionDto
{
    public required string Name { get; init; }
    public long DocumentCount { get; init; }
}
