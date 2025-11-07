# 🚀 Quick Start Guide

Get up and running with French Flashcards in 3 steps!

## Prerequisites

- Docker installed ([Get Docker](https://docs.docker.com/get-docker/))
- Docker Compose installed (usually comes with Docker Desktop)

## Steps

### 1️⃣ Start the Application

```bash
cd /Users/syed.sarjeelyusuf/french_cards
docker-compose up --build
```

**First-time build takes 3-5 minutes** ⏱️

### 2️⃣ Wait for Services

Watch for these messages:
```
✓ flashcard_service    ... started
✓ quiz_service         ... started
✓ progress_service     ... started
✓ frontend             ... started
```

### 3️⃣ Open Your Browser

🌐 **Main App**: http://localhost:3000

## What You Can Do

### 📚 Browse Flashcards
- View 33+ French vocabulary words
- Filter by category (food, colors, verbs, etc.)
- Click cards to see translations

### 🎯 Take Quizzes
- Select category and difficulty
- Answer questions in English
- Get immediate feedback
- See your final score

### 📊 Track Progress
- View your statistics
- See mastered cards
- Find cards that need review
- Monitor quiz history

## Additional URLs

- **Jaeger Tracing UI**: http://localhost:16686
- **Flashcard API**: http://localhost:8001
- **Quiz API**: http://localhost:8002
- **Progress API**: http://localhost:8003

## Stop the Application

```bash
# Stop services (keeps data)
docker-compose down

# Stop and remove all data
docker-compose down -v
```

## Troubleshooting

### Services won't start?
```bash
docker-compose down -v
docker-compose up --build
```

### Port already in use?
Edit `docker-compose.yml` to change port numbers.

### Need help?
Check the full [README.md](README.md) for detailed documentation.

---

**Enjoy learning French! 🇫🇷**


