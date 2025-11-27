using LogMonitoring.Application.DTOs.Collections;
using LogMonitoring.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LogMonitoring.API.Controllers;

[ApiController]
[Route("api/logsources/{logSourceId}/[controller]")]
[Authorize]
public class CollectionsController : ControllerBase
{
    private readonly ILogService _logService;
    private readonly ILogger<CollectionsController> _logger;

    public CollectionsController(ILogService logService, ILogger<CollectionsController> logger)
    {
        _logService = logService;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<List<CollectionDto>>> GetCollections(Guid logSourceId)
    {
        try
        {
            var collections = await _logService.GetCollectionsAsync(logSourceId);
            return Ok(collections);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Invalid operation while getting collections for log source {Id}", logSourceId);
            return NotFound(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving collections for log source {Id}", logSourceId);
            return StatusCode(500, new { message = "An error occurred while retrieving collections" });
        }
    }
}
