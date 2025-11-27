// MongoDB initialization script
// This script creates a demo database with sample log data

// Switch to DemoLogs database
db = db.getSiblingDB('DemoLogs');

// Create sample logs collection
db.createCollection('application_logs');

// Insert sample log data
db.application_logs.insertMany([
  {
    timestamp: new Date('2024-11-27T10:00:00Z'),
    level: 'INFO',
    message: 'Application started successfully',
    user: 'system',
    source: 'App.Main',
    metadata: {
      version: '1.0.0',
      environment: 'development'
    }
  },
  {
    timestamp: new Date('2024-11-27T10:05:23Z'),
    level: 'INFO',
    message: 'User login successful',
    user: 'john.doe@company.com',
    source: 'Auth.Login',
    metadata: {
      ip: '192.168.1.100',
      userAgent: 'Mozilla/5.0'
    }
  },
  {
    timestamp: new Date('2024-11-27T10:10:45Z'),
    level: 'WARN',
    message: 'Database query took longer than expected',
    user: 'john.doe@company.com',
    source: 'Database.Query',
    metadata: {
      query: 'SELECT * FROM Users',
      duration: 1250,
      threshold: 1000
    }
  },
  {
    timestamp: new Date('2024-11-27T10:15:30Z'),
    level: 'ERROR',
    message: 'Failed to connect to external API',
    user: 'system',
    source: 'ExternalService.API',
    exception: {
      type: 'HttpRequestException',
      message: 'Connection timeout',
      stackTrace: 'at System.Net.Http.HttpClient.SendAsync(HttpRequestMessage request)\nat MyApp.Services.ExternalApiService.GetData()'
    },
    metadata: {
      endpoint: 'https://api.example.com/data',
      timeout: 30000
    }
  },
  {
    timestamp: new Date('2024-11-27T10:20:00Z'),
    level: 'DEBUG',
    message: 'Processing batch job',
    user: 'system',
    source: 'BatchJob.Processor',
    metadata: {
      jobId: 'batch-001',
      itemCount: 500,
      progress: 25
    }
  },
  {
    timestamp: new Date('2024-11-27T10:25:15Z'),
    level: 'INFO',
    message: 'Order created successfully',
    user: 'jane.smith@company.com',
    source: 'Order.Create',
    metadata: {
      orderId: 'ORD-12345',
      amount: 250.50,
      currency: 'USD'
    }
  },
  {
    timestamp: new Date('2024-11-27T10:30:22Z'),
    level: 'ERROR',
    message: 'Payment processing failed',
    user: 'jane.smith@company.com',
    source: 'Payment.Process',
    exception: {
      type: 'PaymentException',
      message: 'Insufficient funds',
      stackTrace: 'at MyApp.Payment.PaymentService.ProcessPayment()\nat MyApp.Order.OrderService.CompleteOrder()'
    },
    metadata: {
      orderId: 'ORD-12345',
      amount: 250.50,
      paymentMethod: 'credit_card'
    }
  },
  {
    timestamp: new Date('2024-11-27T10:35:45Z'),
    level: 'FATAL',
    message: 'Critical system error - service shutting down',
    user: 'system',
    source: 'App.Main',
    exception: {
      type: 'OutOfMemoryException',
      message: 'Insufficient memory to continue',
      stackTrace: 'at System.Runtime.GetMemory()\nat MyApp.Services.ProcessingService.ProcessLargeData()'
    },
    metadata: {
      memoryUsage: '95%',
      availableMemory: '512MB'
    }
  },
  {
    timestamp: new Date('2024-11-27T10:40:00Z'),
    level: 'INFO',
    message: 'Service restarted after crash',
    user: 'system',
    source: 'App.Main',
    metadata: {
      downtime: 120,
      recoveryMode: 'automatic'
    }
  },
  {
    timestamp: new Date('2024-11-27T10:45:30Z'),
    level: 'WARN',
    message: 'Cache miss rate higher than threshold',
    user: 'system',
    source: 'Cache.Monitor',
    metadata: {
      missRate: 45.5,
      threshold: 30.0,
      cacheSize: '2GB'
    }
  }
]);

// Create indexes for better query performance
db.application_logs.createIndex({ timestamp: -1 });
db.application_logs.createIndex({ level: 1, timestamp: -1 });
db.application_logs.createIndex({ user: 1, timestamp: -1 });
db.application_logs.createIndex({ message: 'text' });

// Create another collection for a different project
db.createCollection('system_logs');

db.system_logs.insertMany([
  {
    timestamp: new Date('2024-11-27T09:00:00Z'),
    level: 'INFO',
    message: 'System startup initiated',
    host: 'server-01',
    service: 'SystemMonitor'
  },
  {
    timestamp: new Date('2024-11-27T09:15:00Z'),
    level: 'WARN',
    message: 'High CPU usage detected',
    host: 'server-01',
    service: 'SystemMonitor',
    metadata: {
      cpuUsage: 85.5,
      threshold: 80.0
    }
  },
  {
    timestamp: new Date('2024-11-27T09:30:00Z'),
    level: 'ERROR',
    message: 'Disk space running low',
    host: 'server-02',
    service: 'DiskMonitor',
    metadata: {
      availableSpace: '5GB',
      totalSpace: '100GB',
      usagePercent: 95
    }
  }
]);

db.system_logs.createIndex({ timestamp: -1 });
db.system_logs.createIndex({ level: 1, timestamp: -1 });

print('MongoDB demo database initialized successfully!');
print('Database: DemoLogs');
print('Collections:');
print('  - application_logs (10 sample logs)');
print('  - system_logs (3 sample logs)');
