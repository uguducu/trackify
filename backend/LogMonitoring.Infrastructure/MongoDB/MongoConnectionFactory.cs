using LogMonitoring.Application.Interfaces;
using MongoDB.Driver;

namespace LogMonitoring.Infrastructure.MongoDB;

public class MongoConnectionFactory : IMongoConnectionFactory
{
    public IMongoDatabase CreateConnection(string connectionString)
    {
        if (string.IsNullOrEmpty(connectionString))
            throw new ArgumentException("Connection string cannot be null or empty", nameof(connectionString));

        try
        {
            var mongoUrl = MongoUrl.Create(connectionString);
            var client = new MongoClient(connectionString);
            
            var databaseName = mongoUrl.DatabaseName 
                ?? throw new InvalidOperationException("Database name not found in connection string");

            return client.GetDatabase(databaseName);
        }
        catch (Exception ex)
        {
            throw new InvalidOperationException($"Failed to create MongoDB connection: {ex.Message}", ex);
        }
    }
}
