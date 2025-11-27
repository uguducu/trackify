using LogMonitoring.Application.DTOs.LogSources;
using LogMonitoring.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace LogMonitoring.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class LogSourcesController : ControllerBase
{
    private readonly ILogService _logService;
    private readonly ILogger<LogSourcesController> _logger;

    public LogSourcesController(ILogService logService, ILogger<LogSourcesController> logger)
    {
        _logService = logService;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<List<LogSourceDto>>> GetAllLogSources()
    {
        try
        {
            var sources = await _logService.GetAllLogSourcesAsync();
            return Ok(sources);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving log sources");
            return StatusCode(500, new { message = "An error occurred while retrieving log sources" });
        }
    }

    [HttpPost]
    public async Task<ActionResult<LogSourceDto>> CreateLogSource([FromBody] CreateLogSourceRequest request)
    {
        try
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value ?? "unknown";
            var source = await _logService.CreateLogSourceAsync(request, username);
            
            _logger.LogInformation("Log source created: {ProjectName} by {User}", request.ProjectName, username);
            return CreatedAtAction(nameof(GetAllLogSources), new { id = source.Id }, source);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Invalid operation while creating log source");
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating log source");
            return StatusCode(500, new { message = "An error occurred while creating log source" });
        }
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteLogSource(Guid id)
    {
        try
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value ?? "unknown";
            var result = await _logService.DeleteLogSourceAsync(id);
            
            if (!result)
            {
                return NotFound(new { message = "Log source not found" });
            }

            _logger.LogInformation("Log source deleted: {Id} by {User}", id, username);
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting log source {Id}", id);
            return StatusCode(500, new { message = "An error occurred while deleting log source" });
        }
    }
}
