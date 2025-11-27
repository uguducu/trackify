# 🚀 Quick Start Guide

## Prerequisites
- Docker Desktop installed and running
- .NET 9 SDK
- Node.js 18+

## 1️⃣ Start Docker Services
```powershell
docker-compose up -d
```

**Services started:**
- ✅ SQL Server: `localhost:1433` (sa / YourStrong@Passw0rd)
- ✅ MongoDB: `localhost:27017` (admin / admin123)
- ✅ Mongo Express: `http://localhost:8081` (admin / admin)

## 2️⃣ Start Backend
```powershell
cd backend\LogMonitoring.API
dotnet run
```
Backend will run on the port shown (e.g., `http://localhost:5158`)

> ⚠️ Update `frontend\.env` with the correct backend port if different from 5158

## 3️⃣ Start Frontend
```powershell
# Open new terminal
cd frontend
npm install   # Only needed first time
npm run dev
```
Frontend will open at `http://localhost:5173`

## 4️⃣ Login & Add Demo Data
1. Open browser to `http://localhost:5173`
2. Login with:
   - **Username**: `demo`
   - **Password**: `demo`

3. Add Log Source:
   - **Project Name**: `DemoLogs`
   - **Connection String**: `mongodb://admin:admin123@localhost:27017/DemoLogs?authSource=admin`
   - **Description**: `Demo MongoDB with sample logs`

4. Click **"View Collections"** button

5. Browse logs:
   - `application_logs` - 10 sample application logs
   - `system_logs` - 3 sample system logs

## 🎯 Test Features

### Filter Logs
- **By Level**: Select INFO, WARN, ERROR, FATAL, DEBUG
- **By Date**: Set start and end dates
- **By Text**: Search in log messages
- **Pagination**: Navigate through pages

### View Details
- Click any log row to see full details
- Switch between **Pretty View** and **Raw View**
- Expand exception stack traces

### Browse Collections
- See collection names and document counts
- Navigate between different collections

## 🛠️ Troubleshooting

### Backend port different from 5158?
Update `frontend\.env`:
```
VITE_API_URL=http://localhost:YOUR_PORT/api
```
Then restart frontend.

### Docker containers not starting?
```powershell
# Check status
docker-compose ps

# View logs
docker-compose logs sqlserver
docker-compose logs mongodb

# Restart
docker-compose down
docker-compose up -d
```

### Cannot connect to MongoDB?
Test connection in Mongo Express:
- Open `http://localhost:8081`
- Login: admin / admin
- Navigate to DemoLogs database

### SQL Server connection failed?
Wait 10-15 seconds after `docker-compose up` for SQL Server to fully start.

## 🧹 Cleanup

### Stop Everything
```powershell
# Stop frontend & backend: Ctrl+C in terminals
# Stop Docker:
docker-compose down
```

### Remove All Data (Fresh Start)
```powershell
docker-compose down -v
docker-compose up -d
```

## 📚 Next Steps

- Read [README.md](README.md) for full documentation
- Read [docker/README.md](docker/README.md) for Docker details
- Add your own MongoDB log sources
- Configure LDAP authentication (optional)

## 🔗 Quick Links

| Service | URL | Credentials |
|---------|-----|-------------|
| **Frontend** | http://localhost:5173 | demo / demo |
| **Backend API** | http://localhost:5158 | - |
| **Mongo Express** | http://localhost:8081 | admin / admin |
| **SQL Server** | localhost,1433 | sa / YourStrong@Passw0rd |
| **MongoDB** | localhost:27017 | admin / admin123 |

---

**Happy Logging! 📝**
