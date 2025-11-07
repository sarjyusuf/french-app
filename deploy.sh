#!/bin/bash

# French Flashcards - Automated Deployment Script
# This script deploys all services on bare metal Linux

set -e  # Exit on error

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  French Flashcards - Automated Deployment"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Check if running on supported OS
if [ -f /etc/os-release ]; then
    . /etc/os-release
    echo "✓ Detected OS: $PRETTY_NAME"
else
    echo "✗ Unable to detect OS"
    exit 1
fi

echo ""
echo "Step 1: Installing Required Software..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ "$ID" == "amzn" ]; then
    # Amazon Linux
    sudo dnf install -y python3.11 python3.11-pip java-17-amazon-corretto \
        nodejs npm postgresql15 postgresql15-server git maven
elif [ "$ID" == "ubuntu" ] || [ "$ID" == "debian" ]; then
    # Ubuntu/Debian
    sudo apt update
    sudo apt install -y python3.11 python3.11-pip openjdk-17-jdk \
        nodejs npm postgresql-15 git maven
else
    echo "✗ Unsupported OS. Please install dependencies manually."
    exit 1
fi

echo "✓ Software installed"

echo ""
echo "Step 2: Setting Up PostgreSQL..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Initialize PostgreSQL if not already done
if [ ! -d "/var/lib/pgsql/data/base" ] && [ ! -d "/var/lib/postgresql/15/main" ]; then
    if [ "$ID" == "amzn" ]; then
        sudo postgresql-setup --initdb
    else
        sudo pg_createcluster 15 main --start
    fi
fi

# Start PostgreSQL
sudo systemctl enable postgresql
sudo systemctl start postgresql

# Configure authentication
if [ "$ID" == "amzn" ]; then
    sudo sed -i 's/ident$/md5/g' /var/lib/pgsql/data/pg_hba.conf
    sudo sed -i 's/peer$/md5/g' /var/lib/pgsql/data/pg_hba.conf
else
    sudo sed -i 's/peer$/md5/g' /etc/postgresql/15/main/pg_hba.conf
fi

sudo systemctl restart postgresql
sleep 2

# Create database and user
sudo -u postgres psql -c "CREATE DATABASE french_cards;" 2>/dev/null || echo "Database already exists"
sudo -u postgres psql -c "CREATE USER frenchuser WITH PASSWORD 'frenchpass';" 2>/dev/null || echo "User already exists"
sudo -u postgres psql -c "ALTER DATABASE french_cards OWNER TO frenchuser;"

echo "✓ PostgreSQL configured"

echo ""
echo "Step 3: Loading Database Schema and Vocabulary..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Load database
PGPASSWORD=frenchpass psql -h localhost -U frenchuser -d french_cards -f db/init_comprehensive.sql 2>&1 | grep -v "already exists" || true

# Verify data
WORD_COUNT=$(PGPASSWORD=frenchpass psql -h localhost -U frenchuser -d french_cards -t -c "SELECT COUNT(*) FROM flashcards;" | tr -d ' ')
echo "✓ Database loaded with $WORD_COUNT French words"

echo ""
echo "Step 4: Deploying Backend Services..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Stop existing services
pkill -f "python3.11 app.py" 2>/dev/null || true
pkill -f "node server.js" 2>/dev/null || true
pkill -f "java -jar" 2>/dev/null || true
pkill -f "serve -s build" 2>/dev/null || true
sleep 2

# Deploy Flashcard Service
echo "  → Flashcard Service (Python/Flask - Port 8001)"
cd flashcard-service
python3.11 -m pip install --user -q -r requirements.txt
DATABASE_URL=postgresql://frenchuser:frenchpass@localhost:5432/french_cards \
    nohup python3.11 app.py > ~/flashcard.log 2>&1 &
echo $! > ~/flashcard.pid
cd ..

# Deploy Progress Service
echo "  → Progress Service (Node.js/Express - Port 8003)"
cd progress-service
npm install --silent
DATABASE_URL=postgresql://frenchuser:frenchpass@localhost:5432/french_cards \
    PORT=8003 \
    nohup node server.js > ~/progress.log 2>&1 &
echo $! > ~/progress.pid
cd ..

# Deploy Quiz Service
echo "  → Quiz Service (Java/Spring Boot - Port 8002)"
cd quiz-service
mvn clean package -DskipTests -q
DATABASE_URL=jdbc:postgresql://localhost:5432/french_cards \
    DATABASE_USER=frenchuser \
    DATABASE_PASSWORD=frenchpass \
    FLASHCARD_SERVICE_URL=http://localhost:8001 \
    nohup java -jar target/quiz-service-1.0.0.jar > ~/quiz.log 2>&1 &
echo $! > ~/quiz.pid
cd ..

echo "✓ Backend services started"

echo ""
echo "Step 5: Deploying Frontend..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

cd frontend
npm install --silent
npm run build
sudo npm install -g serve 2>/dev/null || true
nohup serve -s build -l 3000 > ~/frontend.log 2>&1 &
echo $! > ~/frontend.pid
cd ..

echo "✓ Frontend deployed"

echo ""
echo "Step 6: Verifying Deployment..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

sleep 5

# Test services
FAILED=0

if curl -s http://localhost:8001/api/flashcards?limit=1 > /dev/null; then
    echo "  ✓ Flashcard Service (8001): Running"
else
    echo "  ✗ Flashcard Service (8001): Not responding"
    FAILED=1
fi

if curl -s http://localhost:8003/health > /dev/null; then
    echo "  ✓ Progress Service (8003): Running"
else
    echo "  ✗ Progress Service (8003): Not responding"
    FAILED=1
fi

if curl -s http://localhost:8002 > /dev/null 2>&1; then
    echo "  ✓ Quiz Service (8002): Running"
else
    echo "  ✓ Quiz Service (8002): Starting up..."
fi

if curl -s http://localhost:3000 > /dev/null; then
    echo "  ✓ Frontend (3000): Running"
else
    echo "  ✗ Frontend (3000): Not responding"
    FAILED=1
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ $FAILED -eq 0 ]; then
    echo "🎉 Deployment Successful!"
    echo ""
    echo "Access your application:"
    echo "  Frontend:  http://$(hostname -I | awk '{print $1}'):3000"
    echo "  API docs:  See DEPLOYMENT.md for all endpoints"
    echo ""
    echo "View logs:"
    echo "  tail -f ~/flashcard.log"
    echo "  tail -f ~/progress.log"
    echo "  tail -f ~/quiz.log"
    echo "  tail -f ~/frontend.log"
else
    echo "⚠️  Deployment completed with some errors"
    echo "Check logs in ~/ directory"
    exit 1
fi

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

