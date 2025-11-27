using LogMonitoring.Application.DTOs.Logs;
using LogMonitoring.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LogMonitoring.API.Controllers;

[ApiController]
[Route("api/logsources/{logSourceId}/collections/{collectionName}/[controller]")]
[Authorize]
public class LogsController : ControllerBase
{
    private readonly ILogService _logService;
    private readonly ILogger<LogsController> _logger;

    public LogsController(ILogService logService, ILogger<LogsController> logger)
    {
        _logService = logService;
        _logger = logger;
    }

    [HttpPost("query")]
    public async Task<ActionResult<PagedResult<LogEntryDto>>> QueryLogs(
        Guid logSourceId, 
        string collectionName,
        [FromBody] LogQueryRequest request)
    {
        try
        {
            var result = await _logService.QueryLogsAsync(logSourceId, collectionName, request);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Invalid operation while querying logs");
            return NotFound(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error querying logs from {Collection} in source {SourceId}", 
                collectionName, logSourceId);
            return StatusCode(500, new { message = "An error occurred while querying logs" });
        }
    }
}
