using LogMonitoring.Application.DTOs.Collections;
using LogMonitoring.Application.DTOs.Logs;
using LogMonitoring.Application.DTOs.LogSources;
using LogMonitoring.Application.Interfaces;
using LogMonitoring.Domain.Entities;
using LogMonitoring.Domain.Enums;
using MongoDB.Bson;
using MongoDB.Driver;

namespace LogMonitoring.Application.Services;

public class LogService : ILogService
{
    private readonly ILogSourceRepository _logSourceRepository;
    private readonly IEncryptionService _encryptionService;
    private readonly IMongoConnectionFactory _mongoConnectionFactory;

    public LogService(
        ILogSourceRepository logSourceRepository,
        IEncryptionService encryptionService,
        IMongoConnectionFactory mongoConnectionFactory)
    {
        _logSourceRepository = logSourceRepository;
        _encryptionService = encryptionService;
        _mongoConnectionFactory = mongoConnectionFactory;
    }

    public async Task<List<LogSourceDto>> GetAllLogSourcesAsync()
    {
        var sources = await _logSourceRepository.GetAllAsync();
        return sources.Select(MapToLogSourceDto).ToList();
    }

    public async Task<LogSourceDto> CreateLogSourceAsync(CreateLogSourceRequest request, string createdBy)
    {
        var existing = await _logSourceRepository.GetByProjectNameAsync(request.ProjectName);
        if (existing != null)
        {
            throw new InvalidOperationException($"Log source with project name '{request.ProjectName}' already exists");
        }

        var encryptedConnectionString = _encryptionService.Encrypt(request.ConnectionString);

        var logSource = new LogSource
        {
            Id = Guid.NewGuid(),
            ProjectName = request.ProjectName,
            EncryptedConnectionString = encryptedConnectionString,
            Description = request.Description,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = createdBy
        };

        var created = await _logSourceRepository.CreateAsync(logSource);

        return MapToLogSourceDto(created);
    }

    public async Task<bool> DeleteLogSourceAsync(Guid id)
    {
        return await _logSourceRepository.DeleteAsync(id);
    }

    public async Task<List<CollectionDto>> GetCollectionsAsync(Guid logSourceId)
    {
        var logSource = await _logSourceRepository.GetByIdAsync(logSourceId);
        if (logSource == null)
        {
            throw new InvalidOperationException($"Log source with ID '{logSourceId}' not found");
        }

        var connectionString = _encryptionService.Decrypt(logSource.EncryptedConnectionString);
        var database = _mongoConnectionFactory.CreateConnection(connectionString);

        var collections = await database.ListCollectionNamesAsync();
        var collectionDtos = new List<CollectionDto>();

        await collections.ForEachAsync(async collectionName =>
        {
            var collection = database.GetCollection<BsonDocument>(collectionName);
            var count = await collection.CountDocumentsAsync(new BsonDocument());
            
            collectionDtos.Add(new CollectionDto
            {
                Name = collectionName,
                DocumentCount = count
            });
        });

        return collectionDtos;
    }

    public async Task<PagedResult<LogEntryDto>> QueryLogsAsync(
        Guid logSourceId,
        string collectionName,
        LogQueryRequest request)
    {
        var logSource = await _logSourceRepository.GetByIdAsync(logSourceId);
        if (logSource == null)
        {
            throw new InvalidOperationException($"Log source with ID '{logSourceId}' not found");
        }

        var connectionString = _encryptionService.Decrypt(logSource.EncryptedConnectionString);
        var database = _mongoConnectionFactory.CreateConnection(connectionString);
        var collection = database.GetCollection<BsonDocument>(collectionName);

        var filterBuilder = Builders<BsonDocument>.Filter;
        var filters = new List<FilterDefinition<BsonDocument>>();

        if (request.StartDate.HasValue)
        {
             filters.Add(filterBuilder.Or(
                filterBuilder.Gte("Timestamp", request.StartDate.Value),
                filterBuilder.Gte("timestamp", request.StartDate.Value),
                filterBuilder.Gte("Date", request.StartDate.Value),
                filterBuilder.Gte("date", request.StartDate.Value)
            ));
        }

        if (request.EndDate.HasValue)
        {
             filters.Add(filterBuilder.Or(
                filterBuilder.Lte("Timestamp", request.EndDate.Value),
                filterBuilder.Lte("timestamp", request.EndDate.Value),
                filterBuilder.Lte("Date", request.EndDate.Value),
                filterBuilder.Lte("date", request.EndDate.Value)
            ));
        }

        if (request.Levels is { Count: > 0 })
        {
            var levelStrings = request.Levels.Select(l => l.ToString()).ToList();
            filters.Add(filterBuilder.Or(
                filterBuilder.In("Level", levelStrings),
                filterBuilder.In("level", levelStrings),
                filterBuilder.In("LogLevel", levelStrings),
                filterBuilder.In("logLevel", levelStrings)
            ));
        }

        if (!string.IsNullOrWhiteSpace(request.Text))
        {
            var regex = new BsonRegularExpression(request.Text, "i");
            filters.Add(filterBuilder.Or(
                filterBuilder.Regex("Message", regex),
                filterBuilder.Regex("message", regex),
                filterBuilder.Regex("Title", regex),
                filterBuilder.Regex("title", regex),
                filterBuilder.Regex("Description", regex),
                filterBuilder.Regex("description", regex),
                filterBuilder.Regex("Exception.Message", regex),
                filterBuilder.Regex("exception.message", regex)
            ));
        }

        var combinedFilter = filters.Any()
            ? filterBuilder.And(filters)
            : filterBuilder.Empty;

        var pageNumber = request.PageNumber <= 0 ? 1 : request.PageNumber;
        var pageSize = request.PageSize <= 0 ? 50 : Math.Min(request.PageSize, 500);

        var totalCount = await collection.CountDocumentsAsync(combinedFilter);

        // Default sort by timestamp desc
        var sortDefinition = request.SortOrder?.Equals("asc", StringComparison.OrdinalIgnoreCase) == true
            ? Builders<BsonDocument>.Sort.Ascending("Timestamp").Ascending("timestamp")
            : Builders<BsonDocument>.Sort.Descending("Timestamp").Descending("timestamp");

        var documents = await collection
            .Find(combinedFilter)
            .Sort(sortDefinition)
            .Skip((pageNumber - 1) * pageSize)
            .Limit(pageSize)
            .ToListAsync();

        var items = documents.Select(MapToLogEntryDto).ToList();

        return new PagedResult<LogEntryDto>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = pageNumber,
            PageSize = pageSize
        };
    }

    private LogEntryDto MapToLogEntryDto(BsonDocument doc)
    {
        var rawDict = new Dictionary<string, object>();
        foreach (var element in doc.Elements)
        {
            rawDict[element.Name] = BsonTypeMapper.MapToDotNetValue(element.Value);
        }

        string? GetStringField(params string[] fieldNames)
        {
            foreach (var fieldName in fieldNames)
            {
                if (doc.Contains(fieldName) && doc[fieldName] != BsonNull.Value)
                {
                    return doc[fieldName].AsString;
                }
            }
            return null;
        }

        DateTime? GetDateTimeField(params string[] fieldNames)
        {
            foreach (var fieldName in fieldNames)
            {
                if (doc.Contains(fieldName) && doc[fieldName].IsValidDateTime)
                {
                    return doc[fieldName].ToUniversalTime();
                }
                if (doc.Contains(fieldName) && doc[fieldName].IsString)
                {
                    if (DateTime.TryParse(doc[fieldName].AsString, out var dateTime))
                    {
                        return dateTime.ToUniversalTime();
                    }
                }
            }
            return null;
        }

        var timestamp = GetDateTimeField("timestamp", "Timestamp", "TimeStamp", "time", "Time", "date", "Date", "createdAt", "CreatedAt", "UtcTimestamp", "utcTimestamp");
        var level = GetStringField("level", "Level", "severity", "Severity", "logLevel", "LogLevel");
        var message = GetStringField("message", "Message", "msg", "Msg", "text", "Text", "RenderedMessage", "renderedMessage", "MessageTemplate", "messageTemplate");
        var title = GetStringField("title", "Title") ?? message;
        var description = GetStringField("description", "Description", "details", "Details") ?? message;
        var technology = GetStringField("technology", "Technology", "tech", "Tech");
        var duration = GetStringField("duration", "Duration", "elapsed", "Elapsed");
        var logger = GetStringField("logger", "Logger", "source", "Source", "category", "Category", "SourceContext", "sourceContext");
        var user = GetStringField("user", "User", "username", "Username", "userName", "UserName");
        var ip = GetStringField("ip", "IP", "ipAddress", "IpAddress", "IPAddress");

        ExceptionDto? exceptionDto = null;
        if (doc.Contains("exception") && doc["exception"].IsBsonDocument)
        {
            var exceptionDoc = doc["exception"].AsBsonDocument;
            exceptionDto = new ExceptionDto
            {
                Message = exceptionDoc.TryGetValue("message", out var messageValue) ? ConvertToString(messageValue) : null,
                StackTrace = exceptionDoc.TryGetValue("stackTrace", out var stackValue) ? ConvertToString(stackValue) : null,
                Type = exceptionDoc.TryGetValue("type", out var typeValue) ? ConvertToString(typeValue) : null
            };
        }

        return new LogEntryDto
        {
            Id = doc["_id"].ToString()!,
            Timestamp = timestamp,
            Level = level,
            Message = message,
            Title = title,
            Description = description,
            Technology = technology,
            Duration = duration,
            Logger = logger,
            User = user,
            IP = ip,
            Exception = exceptionDto,
            RawDocument = rawDict
        };
    }

    private static LogSourceDto MapToLogSourceDto(LogSource source)
    {
        return new LogSourceDto
        {
            Id = source.Id,
            ProjectName = source.ProjectName,
            Description = source.Description,
            CreatedAt = source.CreatedAt,
            CreatedBy = source.CreatedBy
        };
    }

    private static string? ConvertToString(BsonValue? value)
    {
        if (value == null || value.IsBsonNull)
        {
            return null;
        }

        return value.IsString ? value.AsString : value.ToString();
    }
}
