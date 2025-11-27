using LogMonitoring.Application.DTOs.Collections;
using LogMonitoring.Application.DTOs.Logs;
using LogMonitoring.Application.DTOs.LogSources;

namespace LogMonitoring.Application.Interfaces;

public interface ILogService
{
    Task<List<LogSourceDto>> GetAllLogSourcesAsync();
    Task<LogSourceDto> CreateLogSourceAsync(CreateLogSourceRequest request, string createdBy);
    Task<bool> DeleteLogSourceAsync(Guid id);
    Task<List<CollectionDto>> GetCollectionsAsync(Guid logSourceId);
    Task<PagedResult<LogEntryDto>> QueryLogsAsync(Guid logSourceId, string collectionName, LogQueryRequest request);
}
