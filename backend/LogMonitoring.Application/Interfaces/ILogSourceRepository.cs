using LogMonitoring.Domain.Entities;

namespace LogMonitoring.Application.Interfaces;

public interface ILogSourceRepository
{
    Task<List<LogSource>> GetAllAsync();
    Task<LogSource?> GetByIdAsync(Guid id);
    Task<LogSource?> GetByProjectNameAsync(string projectName);
    Task<LogSource> CreateAsync(LogSource logSource);
    Task<bool> DeleteAsync(Guid id);
}
