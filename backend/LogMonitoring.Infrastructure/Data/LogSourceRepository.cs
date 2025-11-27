using LogMonitoring.Application.Interfaces;
using LogMonitoring.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace LogMonitoring.Infrastructure.Data;

public class LogSourceRepository : ILogSourceRepository
{
    private readonly LogMonitoringDbContext _context;

    public LogSourceRepository(LogMonitoringDbContext context)
    {
        _context = context;
    }

    public async Task<List<LogSource>> GetAllAsync()
    {
        return await _context.LogSources
            .OrderByDescending(ls => ls.CreatedAt)
            .ToListAsync();
    }

    public async Task<LogSource?> GetByIdAsync(Guid id)
    {
        return await _context.LogSources.FindAsync(id);
    }

    public async Task<LogSource?> GetByProjectNameAsync(string projectName)
    {
        return await _context.LogSources
            .FirstOrDefaultAsync(ls => ls.ProjectName == projectName);
    }

    public async Task<LogSource> CreateAsync(LogSource logSource)
    {
        _context.LogSources.Add(logSource);
        await _context.SaveChangesAsync();
        return logSource;
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var logSource = await _context.LogSources.FindAsync(id);
        if (logSource == null)
            return false;

        _context.LogSources.Remove(logSource);
        await _context.SaveChangesAsync();
        return true;
    }
}
