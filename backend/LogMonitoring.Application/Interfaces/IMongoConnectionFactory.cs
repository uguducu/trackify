using MongoDB.Driver;

namespace LogMonitoring.Application.Interfaces;

public interface IMongoConnectionFactory
{
    IMongoDatabase CreateConnection(string connectionString);
}
