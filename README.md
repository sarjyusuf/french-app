# 🇫🇷 French Flashcards - Polyglot Microservices Application

A full-stack French vocabulary learning application built with a **polyglot microservices architecture**, featuring **five backend services** in different languages (Python, Java, Node.js, Go) and a React frontend. Includes interactive flashcards with French pronunciation, quizzes, progress tracking, and advanced search capabilities.

## 🏗️ Architecture Overview

```
┌──────────────────────────────────────────────────────────────────┐
│                    Frontend - React 18                            │
│                  (Single Page Application)                        │
│                         Port 3000                                 │
└─────┬──────────┬──────────┬──────────┬─────────────────────────┘
      │          │          │          │
 ┌────▼────┐ ┌──▼────┐ ┌───▼────┐ ┌───▼────────┐
 │Flashcard│ │ Quiz  │ │Progress│ │   Search   │
 │ Service │ │Service│ │Service │ │  Service   │
 │ Flask   │ │Spring │ │Express │ │   Gin      │
 │Python 3.9│ │Boot  │ │Node.js │ │   Go 1.21  │
 │Port 8001│ │Java 17│ │Port8003│ │  Port 8004 │
 └────┬────┘ │Port8002│ └───┬────┘ └─────┬──────┘
      │      └───┬───┘      │            │
      └──────────┼──────────┼────────────┘
                 │          │
        ┌────────▼──────────▼───┐
        │   PostgreSQL 15       │
        │      Port 5432        │
        └───────────────────────┘
```

## 📦 Services & Technology Stack

### 1. **Flashcard Service** - Python Microservice
- **Framework**: Flask 3.0.0 (Lightweight WSGI web framework)
- **Runtime**: Python 3.9
- **Port**: 8001
- **Database Driver**: psycopg2-binary 2.9.9
- **Features**:
  - RESTful CRUD API for flashcard management
  - Category and theme-based filtering
  - Difficulty level filtering
  - 1,678 pre-loaded French vocabulary words across 35 themes
- **Philosophy**: Minimalist, unopinionated micro-framework perfect for simple APIs

### 2. **Quiz Service** - Java Microservice
- **Framework**: Spring Boot 3.1.5 (Enterprise-grade framework)
- **Runtime**: Java 17 (Amazon Corretto)
- **Port**: 8002
- **Build Tool**: Maven 3.8.4
- **ORM**: Hibernate 6.2.13 with Spring Data JPA
- **Application Server**: Embedded Apache Tomcat 10.1.15
- **Features**:
  - Quiz session management with state tracking
  - Answer validation and scoring logic
  - Quiz history persistence
  - Integration with Flashcard Service for question generation
- **Philosophy**: Convention-over-configuration, full-featured enterprise framework with comprehensive ecosystem

### 3. **Progress Service** - Node.js Microservice
- **Framework**: Express.js (Fast, minimal web framework)
- **Runtime**: Node.js 18.20.8
- **Port**: 8003
- **Database Driver**: node-postgres (pg)
- **Features**:
  - Real-time user progress tracking
  - Confidence level calculations
  - Learning statistics and analytics
  - Identifies cards needing review and mastered cards
- **Philosophy**: Event-driven, non-blocking I/O perfect for high-concurrency operations

### 4. **Search Service** - Go Microservice
- **Framework**: Gin 1.9.1 (High-performance HTTP web framework)
- **Runtime**: Go 1.21.5
- **Port**: 8004
- **Database Driver**: lib/pq (PostgreSQL driver)
- **Features**:
  - Full-text search across flashcards
  - Autocomplete suggestions for French words
  - Fuzzy search with pattern matching
  - Category-based search
  - Optimized query performance with ranking
- **Philosophy**: Compiled, statically-typed language with excellent concurrency support via goroutines

### 5. **Frontend** - React Single Page Application
- **Framework**: React 18 (JavaScript UI library)
- **Build Tool**: Create React App
- **Runtime**: Node.js 18 (build time) / Static serving (runtime)
- **Port**: 3000
- **HTTP Client**: Axios
- **Serving**: `serve` static file server
- **Features**:
  - Modern, responsive Material Design-inspired UI
  - Interactive flip cards with CSS animations
  - **French text-to-speech pronunciation** using Web Speech API
  - Theme-based vocabulary filtering
  - Real-time quiz feedback
  - Comprehensive statistics dashboard
- **Philosophy**: Component-based architecture with hooks for state management

### 6. **Database** - PostgreSQL
- **Version**: PostgreSQL 15
- **Port**: 5432
- **Schema**: 4 tables (flashcards, quiz_sessions, quiz_answers, user_progress)
- **Data**: 1,678 French vocabulary entries
- **Categories**: 35 themed categories (abstract, actions, animals, body, business, etc.)

## 🎯 Key Features

### Learning Features
- **📚 1,678 French Vocabulary Words** across 35 thematic categories
- **🔊 French Pronunciation** - Click cards to hear native French pronunciation
- **🎓 Interactive Quizzes** - Test your knowledge with customizable quizzes
- **📊 Progress Tracking** - Monitor your learning with confidence levels
- **🏆 Achievement Tracking** - Identify mastered cards and areas needing review

### Technical Features
- **Polyglot Microservices** - Python, Java, Node.js, React
- **RESTful APIs** - Clean, well-documented endpoints
- **Real-time Statistics** - Track progress across all vocabulary
- **Responsive Design** - Works on desktop, tablet, and mobile

## 🚀 Local Development with Docker

### Prerequisites

- Docker (version 20.10 or higher)
- Docker Compose (version 2.0 or higher)

### Quick Start

```bash
# Clone the repository
git clone https://github.com/sarjyusuf/french-app.git
cd french-app

# Start all services
docker-compose up --build

# Wait for services to start (2-3 minutes)
# Access the application at http://localhost:3000
```

### Access URLs

- **Frontend**: http://localhost:3000
- **Flashcard API**: http://localhost:8001
- **Quiz API**: http://localhost:8002
- **Progress API**: http://localhost:8003

### Stopping the Application

```bash
# Stop services
docker-compose down

# Stop and remove volumes (including database data)
docker-compose down -v
```

## 🔧 Bare Metal Deployment

### Prerequisites

```bash
# System Requirements
- Python 3.9+
- Java 17 (Amazon Corretto)
- Node.js 18+
- PostgreSQL 15
- Maven 3.8+
- Git
```

### Installation Steps

```bash
# 1. Install dependencies (example for Amazon Linux/RHEL)
sudo yum install -y python3 python3-pip postgresql15 postgresql15-server \
  java-17-amazon-corretto-devel maven nodejs git

# 2. Setup PostgreSQL
sudo postgresql-setup --initdb
sudo systemctl enable postgresql
sudo systemctl start postgresql

# 3. Create database
sudo -u postgres psql -c "CREATE USER frenchuser WITH PASSWORD 'frenchpass';"
sudo -u postgres psql -c "CREATE DATABASE french_cards OWNER frenchuser;"

# 4. Clone repository
git clone https://github.com/sarjyusuf/french-app.git
cd french-app

# 5. Initialize database
PGPASSWORD=frenchpass psql -h localhost -U frenchuser -d french_cards -f db/init_comprehensive.sql

# 6. Start Flashcard Service
cd flashcard-service
export DATABASE_URL='postgresql://frenchuser:frenchpass@localhost:5432/french_cards'
nohup python3 app.py > flashcard.log 2>&1 &

# 7. Start Progress Service
cd ../progress-service
npm install
export DATABASE_URL='postgresql://frenchuser:frenchpass@localhost:5432/french_cards'
nohup node server.js > progress.log 2>&1 &

# 8. Start Quiz Service
cd ../quiz-service
mvn clean package -DskipTests
export DATABASE_URL='jdbc:postgresql://localhost:5432/french_cards'
export DATABASE_USER='frenchuser'
export DATABASE_PASSWORD='frenchpass'
export FLASHCARD_SERVICE_URL='http://localhost:8001'
nohup java -jar target/quiz-service-1.0.0.jar > quiz.log 2>&1 &

# 9. Start Frontend
cd ../frontend
npm install
export REACT_APP_FLASHCARD_SERVICE='http://localhost:8001'
export REACT_APP_QUIZ_SERVICE='http://localhost:8002'
export REACT_APP_PROGRESS_SERVICE='http://localhost:8003'
npm run build
npx serve -s build -l 3000 > frontend.log 2>&1 &
```

## 🔍 API Documentation

### Flashcard Service API (Port 8001)

```bash
# Get all flashcards (with optional filters)
GET /api/flashcards?category=food&difficulty=beginner&limit=10

# Get specific flashcard
GET /api/flashcards/:id

# Get all unique themes
GET /api/themes

# Get all categories  
GET /api/categories

# Create flashcard
POST /api/flashcards
{
  "french_word": "bonjour",
  "english_translation": "hello",
  "category": "greetings",
  "difficulty_level": "beginner"
}

# Update flashcard
PUT /api/flashcards/:id

# Delete flashcard
DELETE /api/flashcards/:id
```

### Quiz Service API (Port 8002)

```bash
# Start quiz session
POST /api/quiz/start
{
  "userId": "user123",
  "numberOfQuestions": 10,
  "category": "food",
  "difficulty": "beginner"
}

# Submit answer
POST /api/quiz/sessions/:sessionId/answer
{
  "flashcardId": 1,
  "answer": "hello"
}

# Complete quiz
POST /api/quiz/sessions/:sessionId/complete

# Get quiz session
GET /api/quiz/sessions/:sessionId

# Get quiz history
GET /api/quiz/history?userId=user123
```

### Progress Service API (Port 8003)

```bash
# Get all progress for user
GET /api/progress/:userId

# Get progress for specific flashcard
GET /api/progress/:userId/flashcard/:flashcardId

# Update progress after quiz
POST /api/progress/:userId/flashcard/:flashcardId
{
  "isCorrect": true
}

# Get user statistics
GET /api/progress/:userId/stats

# Get cards needing review (confidence < 50%)
GET /api/progress/:userId/review-needed?threshold=0.5

# Get mastered cards (confidence >= 80%)
GET /api/progress/:userId/mastered?threshold=0.8

# Reset user progress
DELETE /api/progress/:userId
```

### Search Service API (Port 8004)

```bash
# Full-text search (searches French word, English translation, category)
GET /api/search?q=hello&limit=10

# Autocomplete French words (returns suggestions starting with query)
GET /api/search/autocomplete?q=bon

# Fuzzy search (allows character differences and transpositions)
GET /api/search/fuzzy?q=bonjur

# Search by category
GET /api/search/category/:category

# Health check
GET /health
```

## 🧪 Testing

### Manual Testing with cURL

```bash
# Test Flashcard Service
curl http://localhost:8001/api/flashcards?limit=5

# Test Quiz Start
curl -X POST http://localhost:8002/api/quiz/start \
  -H "Content-Type: application/json" \
  -d '{"userId":"test","numberOfQuestions":5}'

# Test Progress Service
curl http://localhost:8003/api/progress/test_user/stats

# Test Search Service
curl "http://localhost:8004/api/search?q=hello&limit=5"
curl "http://localhost:8004/api/search/autocomplete?q=bon"
```

### Health Checks

```bash
curl http://localhost:8001/health  # Flashcard
curl http://localhost:8003/health  # Progress
curl http://localhost:8004/health  # Search
curl http://localhost:8002/        # Quiz (returns 404 but confirms service is up)
```

## 📈 Vocabulary Dataset

- **Total Words**: 1,678
- **Themes**: 35 (abstract, actions, animals, body, business, clothing, colors, communication, cooking, education, emotions, entertainment, family, food, geography, greetings, health, home, law, materials, money, nature, numbers, people, places, qualities, science, shopping, sports, technology, time, transportation, verbs, weather, work)
- **Difficulty Levels**: Beginner, Intermediate, Advanced
- **Source**: Curated for French language learners

## 🎓 Framework Comparison

| Feature | Flask (Python) | Spring Boot (Java) | Express (Node.js) | Gin (Go) |
|---------|---------------|-------------------|-------------------|----------|
| **Type** | Micro-framework | Full framework | Minimal framework | Micro-framework |
| **Paradigm** | Synchronous | Multithreaded | Event-driven | Concurrent |
| **Concurrency Model** | Threading/Asyncio | Thread pools | Single-threaded event loop | Goroutines (lightweight threads) |
| **Startup Time** | < 1 second | 5-10 seconds | < 1 second | < 0.5 seconds |
| **Memory Footprint** | ~30-50 MB | ~200-300 MB | ~50-80 MB | ~10-20 MB |
| **Best For** | Simple APIs | Complex business logic | I/O-heavy operations | High-performance APIs |
| **Ecosystem** | Extensive | Comprehensive | Massive | Growing |
| **Learning Curve** | Easy | Moderate-Steep | Easy | Moderate |
| **Compilation** | Interpreted | JIT compiled | Interpreted | Statically compiled |

## 🛠️ Development

### Project Structure

```
french-app/
├── README.md
├── docker-compose.yml
├── db/
│   └── init_comprehensive.sql (1,678 vocabulary entries)
├── flashcard-service/
│   ├── app.py (Flask application)
│   ├── requirements.txt
│   └── Dockerfile
├── quiz-service/
│   ├── pom.xml (Maven config)
│   ├── src/main/java/com/frenchcards/quizservice/
│   └── Dockerfile
├── progress-service/
│   ├── server.js (Express application)
│   ├── package.json
│   └── Dockerfile
├── search-service/
│   ├── main.go (Gin application)
│   └── go.mod (Go module definition)
└── frontend/
    ├── src/
    │   ├── components/ (React components)
    │   └── services/api.js (API client)
    ├── package.json
    └── Dockerfile
```

## 🔧 Troubleshooting

### Service not responding
```bash
# Check if service is running
ps aux | grep -E '(python3 app.py|node server.js|java.*quiz-service)'

# Check logs
tail -f flashcard-service/flashcard.log
tail -f progress-service/progress.log
tail -f quiz-service/quiz.log
tail -f frontend/frontend.log
```

### Database connection issues
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Test database connection
PGPASSWORD=frenchpass psql -h localhost -U frenchuser -d french_cards -c "SELECT COUNT(*) FROM flashcards;"
```

### Port conflicts

If default ports are in use, modify them in:
- `docker-compose.yml` for Docker deployment
- Environment variables or service configs for bare metal deployment

## 🎯 Learning Outcomes

This project demonstrates:

- ✅ **Polyglot Microservices** - Python, Java, Node.js, and Go working together
- ✅ **Framework Diversity** - Flask, Spring Boot, Express, Gin, and React
- ✅ **RESTful API Design** - Clean, documented endpoints across 4 backend services
- ✅ **Database Design** - Normalized PostgreSQL schema
- ✅ **Modern Frontend** - React with hooks and functional components
- ✅ **Web Speech API** - Browser-based text-to-speech for French pronunciation
- ✅ **Inter-Service Communication** - HTTP-based microservices architecture
- ✅ **Search Optimization** - Full-text search, autocomplete, and fuzzy matching
- ✅ **Containerization** - Docker and Docker Compose
- ✅ **Compiled vs Interpreted Languages** - Performance comparison across different runtimes

## 📝 Use Cases

This application is perfect for:

- **Learning polyglot microservices architecture**
- **Testing observability and monitoring tools**
- **Evaluating APM solutions**
- **Demonstrating distributed systems concepts**
- **Teaching French vocabulary**
- **Benchmarking different programming languages and frameworks**

## 📝 License

This project is open source and available for educational purposes.

## 👨‍💻 Author

**sarjyusuf**
- Email: syed.sarjeelyusuf@datadoghq.com
- GitHub: [@sarjyusuf](https://github.com/sarjyusuf)

## 🙏 Acknowledgments

- French vocabulary dataset curated from educational resources
- Spring Boot, Flask, and Express communities
- React team for excellent documentation

---

**Bonne chance avec votre apprentissage du français!** 🇫🇷  
*(Good luck with your French learning!)*

**Amusez-vous bien!** 🎉  
*(Have fun!)*
