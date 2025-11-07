#!/bin/bash
# Restart all services script

echo "=== Stopping All Services ==="
pkill -f "python3.11 app.py" 2>/dev/null
pkill -f "node server.js" 2>/dev/null
pkill -f "java -jar" 2>/dev/null
pkill -f "serve -s build" 2>/dev/null
sleep 3
echo "✅ Services stopped"

echo ""
echo "=== Starting Flashcard Service (Port 8001) ==="
cd ~/french_cards/flashcard-service
DATABASE_URL=postgresql://frenchuser:frenchpass@localhost:5432/french_cards \
    nohup python3.11 app.py > ~/flashcard.log 2>&1 &
echo $! > ~/flashcard.pid
sleep 2
echo "✅ Flashcard Service started"

echo ""
echo "=== Starting Progress Service (Port 8003) ==="
cd ~/french_cards/progress-service
DATABASE_URL=postgresql://frenchuser:frenchpass@localhost:5432/french_cards \
    PORT=8003 \
    nohup node server.js > ~/progress.log 2>&1 &
echo $! > ~/progress.pid
sleep 2
echo "✅ Progress Service started"

echo ""
echo "=== Starting Quiz Service (Port 8002) ==="
cd ~/french_cards/quiz-service
DATABASE_URL=jdbc:postgresql://localhost:5432/french_cards \
    DATABASE_USER=frenchuser \
    DATABASE_PASSWORD=frenchpass \
    FLASHCARD_SERVICE_URL=http://localhost:8001 \
    nohup java -jar target/quiz-service-1.0.0.jar > ~/quiz.log 2>&1 &
echo $! > ~/quiz.pid
sleep 2
echo "✅ Quiz Service started"

echo ""
echo "=== Starting Frontend (Port 3000) ==="
cd ~/french_cards/frontend
nohup serve -s build -l 3000 > ~/frontend.log 2>&1 &
echo $! > ~/frontend.pid
sleep 2
echo "✅ Frontend started"

echo ""
echo "=== All Services Restarted ==="

