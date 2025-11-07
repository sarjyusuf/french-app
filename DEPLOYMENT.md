# 🚀 Deployment Guide - French Flashcards Application

This guide covers deploying the French Flashcards microservices application on bare metal Linux (EC2).

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Detailed Deployment Steps](#detailed-deployment-steps)
- [Datadog APM Setup](#datadog-apm-setup)
- [Service Management](#service-management)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

### System Requirements

- **OS**: Amazon Linux 2023, Ubuntu 20.04+, or similar
- **RAM**: Minimum 4GB (8GB recommended)
- **CPU**: 2+ cores recommended
- **Disk**: 10GB+ free space

### Required Software

- Python 3.11+
- Java 17 (Amazon Corretto)
- Node.js 18+
- PostgreSQL 15+
- Maven 3.8+
- Git

---

## Quick Start

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd french_cards

# 2. Run the automated setup script
chmod +x deploy.sh
./deploy.sh

# 3. Access the application
# Frontend: http://your-server:3000
# APIs: ports 8001, 8002, 8003
```

---

## Detailed Deployment Steps

### Step 1: Install Required Software

#### On Amazon Linux 2023:

```bash
# Update system
sudo dnf update -y

# Install all required packages
sudo dnf install -y \
  python3.11 \
  python3.11-pip \
  java-17-amazon-corretto \
  nodejs \
  npm \
  postgresql15 \
  postgresql15-server \
  git \
  maven
```

#### On Ubuntu 20.04+:

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Python 3.11
sudo apt install -y python3.11 python3.11-pip

# Install Java 17
sudo apt install -y openjdk-17-jdk

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL 15
sudo apt install -y postgresql-15

# Install Maven and Git
sudo apt install -y maven git
```

---

### Step 2: Set Up PostgreSQL Database

```bash
# Initialize PostgreSQL
sudo postgresql-setup --initdb  # Amazon Linux
# OR
sudo pg_createcluster 15 main --start  # Ubuntu

# Start and enable PostgreSQL
sudo systemctl enable postgresql
sudo systemctl start postgresql

# Configure authentication
sudo sed -i 's/ident$/md5/g' /var/lib/pgsql/data/pg_hba.conf  # Amazon Linux
# OR
sudo sed -i 's/peer$/md5/g' /etc/postgresql/15/main/pg_hba.conf  # Ubuntu

# Restart PostgreSQL
sudo systemctl restart postgresql

# Create database and user
sudo -u postgres bash -c "psql -c \"CREATE DATABASE french_cards;\""
sudo -u postgres bash -c "psql -c \"CREATE USER frenchuser WITH PASSWORD 'frenchpass';\""
sudo -u postgres bash -c "psql -c \"ALTER DATABASE french_cards OWNER TO frenchuser;\""
```

---

### Step 3: Deploy Application Code

```bash
# Clone the repository (if not already done)
git clone <your-repo-url>
cd french_cards

# Load database schema and vocabulary
PGPASSWORD=frenchpass psql -h localhost -U frenchuser -d french_cards -f db/init_comprehensive.sql

# Verify data loaded
PGPASSWORD=frenchpass psql -h localhost -U frenchuser -d french_cards -c "SELECT COUNT(*) FROM flashcards;"
# Should show: 1678
```

---

### Step 4: Deploy Backend Services

#### A. Flashcard Service (Python/Flask - Port 8001)

```bash
cd ~/french_cards/flashcard-service

# Install dependencies
python3.11 -m pip install --user -r requirements.txt

# Start service
DATABASE_URL=postgresql://frenchuser:frenchpass@localhost:5432/french_cards \
  nohup python3.11 app.py > ~/flashcard.log 2>&1 &

echo $! > ~/flashcard.pid

# Test
curl http://localhost:8001/api/flashcards?limit=1
```

#### B. Progress Service (Node.js/Express - Port 8003)

```bash
cd ~/french_cards/progress-service

# Install dependencies
npm install

# Start service
DATABASE_URL=postgresql://frenchuser:frenchpass@localhost:5432/french_cards \
  PORT=8003 \
  nohup node server.js > ~/progress.log 2>&1 &

echo $! > ~/progress.pid

# Test
curl http://localhost:8003/health
```

#### C. Quiz Service (Java/Spring Boot - Port 8002)

```bash
cd ~/french_cards/quiz-service

# Build with Maven
mvn clean package -DskipTests

# Start service
DATABASE_URL=jdbc:postgresql://localhost:5432/french_cards \
  DATABASE_USER=frenchuser \
  DATABASE_PASSWORD=frenchpass \
  FLASHCARD_SERVICE_URL=http://localhost:8001 \
  nohup java -jar target/quiz-service-1.0.0.jar > ~/quiz.log 2>&1 &

echo $! > ~/quiz.pid

# Test
curl http://localhost:8002/
```

---

### Step 5: Deploy Frontend

```bash
cd ~/french_cards/frontend

# Install dependencies
npm install

# Build for production
npm run build

# Install serve (if not already installed)
sudo npm install -g serve

# Start frontend
nohup serve -s build -l 3000 > ~/frontend.log 2>&1 &

echo $! > ~/frontend.pid

# Test
curl http://localhost:3000
```

---

## Service Management

### Restart All Services

Use the provided restart script:

```bash
cd ~/french_cards
bash restart_all.sh
```

Or manually:

```bash
# Stop all services
pkill -f "python3.11 app.py"
pkill -f "node server.js"
pkill -f "java -jar"
pkill -f "serve -s build"

# Start services (follow Step 4 and 5 above)
```

### Check Service Status

```bash
# View running processes
ps aux | grep -E '(python3.11 app.py|node server.js|java -jar|serve -s build)' | grep -v grep

# Check logs
tail -f ~/flashcard.log
tail -f ~/progress.log
tail -f ~/quiz.log
tail -f ~/frontend.log

# Test endpoints
curl http://localhost:8001/api/flashcards?limit=1  # Flashcard
curl http://localhost:8003/health                   # Progress
curl http://localhost:8002/                         # Quiz
curl http://localhost:3000                          # Frontend
```

---

## Datadog APM Setup

### Single Step Instrumentation (Recommended)

This deployment uses Datadog's Single Step Instrumentation, which automatically injects APM SDKs without code changes.

#### 1. Install Datadog Agent

```bash
# Get your API key from https://app.datadoghq.com/organization-settings/api-keys

# Install Datadog Agent
DD_API_KEY=<YOUR_API_KEY> \
DD_SITE="datadoghq.com" \
bash -c "$(curl -L https://s3.amazonaws.com/dd-agent/scripts/install_script_agent7.sh)"

# Verify agent is running
sudo systemctl status datadog-agent
```

#### 2. Enable APM in Datadog Agent

```bash
# Edit Datadog configuration
sudo nano /etc/datadog-agent/datadog.yaml

# Uncomment these lines:
# apm_config:
#   enabled: true

# Restart agent
sudo systemctl restart datadog-agent
```

#### 3. Verify APM is Working

```bash
# Check agent status
sudo datadog-agent status | grep -A 20 "APM Agent"

# You should see:
# APM Agent
# =========
#   Status: Running
#   Receiver: localhost:8126
```

#### 4. View Traces in Datadog

1. Go to https://app.datadoghq.com/apm/services
2. You should see your services:
   - `flask` (Flashcard Service)
   - `quiz-service` (Quiz Service)
   - `service:nodejs` (Progress Service)

3. Navigate to https://app.datadoghq.com/apm/traces to see individual traces

---

## 🔧 Troubleshooting

### Services Won't Start

```bash
# Check if ports are already in use
sudo netstat -tulpn | grep -E '(8001|8002|8003|3000|5432)'

# Check service logs
tail -50 ~/flashcard.log
tail -50 ~/progress.log
tail -50 ~/quiz.log
tail -50 ~/frontend.log
```

### Database Connection Issues

```bash
# Verify PostgreSQL is running
sudo systemctl status postgresql

# Test database connection
PGPASSWORD=frenchpass psql -h localhost -U frenchuser -d french_cards -c "SELECT version();"

# Check pg_hba.conf authentication
sudo cat /var/lib/pgsql/data/pg_hba.conf | grep -v "^#" | grep -v "^$"
```

### Memory Issues

```bash
# Check memory usage
free -h

# Check service memory consumption
ps aux | grep -E '(python|java|node)' | awk '{print $2, $4, $11}'

# If Java service uses too much memory, add memory limits:
java -Xmx512m -Xms256m -jar target/quiz-service-1.0.0.jar
```

### No Traces in Datadog

```bash
# Check if APM agent is receiving traces
sudo datadog-agent status | grep -A 30 "Receiver (previous minute)"

# You should see trace counts for each service

# Check trace-agent logs
sudo tail -100 /var/log/datadog/trace-agent.log

# Generate test traffic
for i in {1..20}; do
  curl -s http://localhost:8001/api/flashcards?limit=5 > /dev/null
  curl -s http://localhost:8003/health > /dev/null
done

# Wait 1-2 minutes and check Datadog UI
```

---

## 🔐 Security Considerations

### For Production Deployments:

1. **Change Default Passwords**
   ```bash
   # Update database password
   sudo -u postgres psql -c "ALTER USER frenchuser WITH PASSWORD 'strong-password-here';"
   
   # Update in all service environment variables
   ```

2. **Configure Firewall**
   ```bash
   # Allow only necessary ports
   sudo firewall-cmd --permanent --add-port=3000/tcp
   sudo firewall-cmd --permanent --add-port=8001-8003/tcp
   sudo firewall-cmd --reload
   ```

3. **Use Reverse Proxy (Nginx)**
   ```bash
   # Install Nginx
   sudo dnf install nginx -y  # Amazon Linux
   # OR
   sudo apt install nginx -y  # Ubuntu
   
   # Configure SSL/TLS and proxy to your services
   ```

4. **Set Up Systemd Services**
   
   Create systemd service files for auto-restart and boot-time startup.

---

## 📊 Monitoring

### View Application Metrics

- **Datadog APM**: https://app.datadoghq.com/apm/services
- **Service Map**: https://app.datadoghq.com/apm/map
- **Traces Explorer**: https://app.datadoghq.com/apm/traces
- **Infrastructure**: https://app.datadoghq.com/infrastructure

### Generate Test Traffic

```bash
# Use the provided traffic generation script
cd ~/french_cards
bash generate_traffic.sh

# Or manually
for i in {1..100}; do
  curl -s http://localhost:8001/api/flashcards?limit=5 > /dev/null
  curl -s http://localhost:8003/health > /dev/null
  curl -s http://localhost:3000 > /dev/null
  sleep 0.2
done
```

---

## 📝 Next Steps

1. **Set Up Systemd Services** - For automatic restart and boot-time startup
2. **Configure Nginx** - For SSL/TLS and reverse proxy
3. **Set Up Backups** - Regular database backups
4. **Configure Alerts** - In Datadog for service health
5. **Enable Logs** - Send application logs to Datadog

---

## 🆘 Need Help?

- Check application logs in `~/` directory
- Review Datadog APM traces for errors
- Verify all services are running: `ps aux | grep -E '(python|java|node|serve)'`
- Test each endpoint individually

---

**Deployment Complete! 🎉**

Your French Flashcards microservices application is now running on bare metal with full Datadog APM observability!

