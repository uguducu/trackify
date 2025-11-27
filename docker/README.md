# Docker Setup

This folder contains Docker configuration files for local development.

## Quick Start

### 1. Start All Services

From the project root, run:

```powershell
docker-compose up -d
```

This will start:
- **SQL Server** on port `1433`
- **MongoDB** on port `27017` with demo data
- **Mongo Express** (Web UI) on port `8081`

### 2. Verify Services

Check if all containers are running:

```powershell
docker-compose ps
```

Expected output:
```
NAME                      STATUS    PORTS
log-app-sqlserver         Up        0.0.0.0:1433->1433/tcp
log-app-mongodb          Up        0.0.0.0:27017->27017/tcp
log-app-mongo-express    Up        0.0.0.0:8081->8081/tcp
```

### 3. Access Services

**SQL Server**:
- Host: `localhost,1433`
- Username: `sa`
- Password: `YourStrong@Passw0rd`
- Connection String: `Server=localhost,1433;Database=LogMonitoring;User Id=sa;Password=YourStrong@Passw0rd;TrustServerCertificate=True`

**MongoDB**:
- Host: `localhost:27017`
- Username: `admin`
- Password: `admin123`
- Connection String: `mongodb://admin:admin123@localhost:27017/DemoLogs?authSource=admin`

**Mongo Express (Web UI)**:
- URL: http://localhost:8081
- Username: `admin`
- Password: `admin`

### 4. Stop Services

```powershell
docker-compose down
```

To remove volumes (data) as well:

```powershell
docker-compose down -v
```

## Demo Data

The MongoDB container comes pre-loaded with sample log data in the `DemoLogs` database:

- **application_logs** collection: 10 sample application logs with various levels (INFO, WARN, ERROR, FATAL, DEBUG)
- **system_logs** collection: 3 sample system monitoring logs

You can add this as your first log source in the application:
- **Project Name**: DemoLogs
- **Connection String**: `mongodb://admin:admin123@localhost:27017/DemoLogs?authSource=admin`

## Troubleshooting

### SQL Server container fails to start

Make sure port 1433 is not already in use:
```powershell
netstat -ano | findstr :1433
```

If the port is in use, either stop the conflicting service or change the port in `docker-compose.yml`.

### MongoDB container fails to start

Make sure port 27017 is not already in use:
```powershell
netstat -ano | findstr :27017
```

### View container logs

```powershell
docker-compose logs sqlserver
docker-compose logs mongodb
docker-compose logs mongo-express
```

### Connect to MongoDB shell

```powershell
docker exec -it log-app-mongodb mongosh -u admin -p admin123 --authenticationDatabase admin
```

### Connect to SQL Server

Using Azure Data Studio or SQL Server Management Studio:
- Server: `localhost,1433`
- Authentication: SQL Server Authentication
- Username: `sa`
- Password: `YourStrong@Passw0rd`

## Adding More Sample Data

To add more sample data to MongoDB, you can:

1. Use Mongo Express web interface (http://localhost:8081)
2. Connect with MongoDB Compass
3. Use mongosh:

```powershell
docker exec -it log-app-mongodb mongosh -u admin -p admin123 --authenticationDatabase admin

use DemoLogs
db.application_logs.insertOne({
  timestamp: new Date(),
  level: "INFO",
  message: "Your custom log message",
  user: "test@company.com",
  source: "CustomSource"
})
```

## Data Persistence

Data is stored in Docker volumes:
- `log-app_sqlserver_data`: SQL Server data
- `log-app_mongodb_data`: MongoDB data

These volumes persist even when containers are stopped. To reset all data:

```powershell
docker-compose down -v
docker-compose up -d
```
