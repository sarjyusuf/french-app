# 🇫🇷 French Flashcards - Polyglot Microservices Application

A full-stack French vocabulary learning application built with a **polyglot microservices architecture**, featuring four services in different languages and frameworks. Includes interactive flashcards with French pronunciation, quizzes, and progress tracking.

## 🏗️ Architecture Overview

```
┌──────────────────────────────────────────────────────────────────┐
│                    Frontend - React 18                            │
│                  (Single Page Application)                        │
│                         Port 3000                                 │
└────────────┬──────────────┬──────────────┬────────────────────────┘
             │              │              │
    ┌────────▼────────┐ ┌──▼──────────┐ ┌─▼────────────────┐
    │  Flashcard      │ │   Quiz      │ │   Progress       │
    │  Service        │ │  Service    │ │   Service        │
    │  Flask 3.0      │ │ Spring Boot │ │   Express        │
    │  Python 3.9     │ │ Java 17     │ │   Node.js 18     │
    │  Port 8001      │ │ Port 8002   │ │   Port 8003      │
    └─────────┬───────┘ └──────┬──────┘ └────────┬─────────┘
              │                │                  │
              └────────────────┼──────────────────┘
                               │
                      ┌────────▼────────┐
                      │   PostgreSQL 15 │
                      │   Port 5432     │
                      └─────────────────┘
                               │
                      ┌────────▼────────┐
                      │  Datadog Agent  │
                      │  APM + Metrics  │
                      └─────────────────┘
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

### 4. **Frontend** - React Single Page Application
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

### 5. **Database** - PostgreSQL
- **Version**: PostgreSQL 15
- **Port**: 5432
- **Schema**: 4 tables (flashcards, quiz_sessions, quiz_answers, user_progress)
- **Data**: 1,678 French vocabulary entries
- **Categories**: 35 themed categories (abstract, actions, animals, body, business, etc.)

### 6. **Observability** - Datadog APM
- **Agent Version**: Datadog Agent 7.72.1
- **Instrumentation Method**: Single Step Instrumentation (SSI) - Host-based
- **Mechanism**: LD_PRELOAD injection (`/etc/ld.so.preload`)
- **Tracers Installed**:
  - Python Tracer: 3.18.0 (ddtrace)
  - Java Tracer: 1.55.0 (dd-java-agent.jar)
  - Node.js Tracer: 5.76.0 (@datadog/dd-trace)
- **Environment**: `dev`
- **Features**: Automatic distributed tracing without code changes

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
- **Distributed Tracing** - Full observability with Datadog APM

## 🚀 Deployment

### Current Deployment: AWS EC2 Bare Metal

This application is deployed on **AWS EC2** (eu-north-1 region) running bare metal (no containers):

- **Instance Type**: Amazon Linux 2023
- **Services**: Running as native processes (not Dockerized)
- **Process Management**: `nohup` for background execution
- **Persistence**: PostgreSQL running as systemd service

### Access URLs

- **Frontend**: http://ec2-16-16-97-195.eu-north-1.compute.amazonaws.com:3000
- **Flashcard API**: http://ec2-16-16-97-195.eu-north-1.compute.amazonaws.com:8001
- **Quiz API**: http://ec2-16-16-97-195.eu-north-1.compute.amazonaws.com:8002
- **Progress API**: http://ec2-16-16-97-195.eu-north-1.compute.amazonaws.com:8003

### Prerequisites for Deployment

```bash
# System Requirements
- Python 3.9+
- Java 17 (Amazon Corretto)
- Node.js 18+
- PostgreSQL 15
- Maven 3.8+
- Git
```

### Quick Deployment

```bash
# 1. SSH into EC2
ssh -i your-key.pem ec2-user@your-instance-ip

# 2. Install all dependencies
sudo yum install -y python3 python3-pip postgresql15 postgresql15-server \
  java-17-amazon-corretto-devel maven nodejs git

# 3. Setup PostgreSQL
sudo postgresql-setup --initdb
sudo systemctl enable postgresql
sudo systemctl start postgresql

# Create database
sudo -u postgres psql -c "CREATE USER frenchuser WITH PASSWORD 'frenchpass';"
sudo -u postgres psql -c "CREATE DATABASE french_cards OWNER frenchuser;"

# 4. Clone repository
git clone https://github.com/sarjyusuf/french-app.git
cd french-app

# 5. Initialize database
PGPASSWORD=frenchpass psql -h localhost -U frenchuser -d french_cards -f db/init_comprehensive.sql

# 6. Start services
cd flashcard-service && nohup python3 app.py > flashcard.log 2>&1 &
cd progress-service && nohup node server.js > progress.log 2>&1 &
cd quiz-service && mvn clean package && nohup java -jar target/quiz-service-1.0.0.jar > quiz.log 2>&1 &
cd frontend && npm install && npm run build && nohup npx serve -s build -l 3000 > frontend.log 2>&1 &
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

## 📊 Datadog APM Integration

### Single Step Instrumentation (SSI)

This application uses **Datadog Single Step Instrumentation** for automatic APM without code changes:

```bash
# Installation command used:
DD_API_KEY=<your-key> \
DD_SITE="datadoghq.com" \
DD_REMOTE_UPDATES=true \
DD_APM_INSTRUMENTATION_ENABLED=host \
DD_ENV=dev \
DD_APM_INSTRUMENTATION_LIBRARIES=java:1,python:3,js:5 \
bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
```

### How SSI Works

1. **LD_PRELOAD Injection**: Installs `/opt/datadog-packages/datadog-apm-inject/stable/inject/launcher.preload.so`
2. **Process Interception**: Intercepts all process creation on the host
3. **Automatic Instrumentation**: Injects appropriate tracer based on language:
   - Python → ddtrace (3.18.0)
   - Java → dd-java-agent (1.55.0)
   - Node.js → dd-trace (5.76.0)

### Tracer Locations

```
/opt/datadog-packages/
├── datadog-apm-inject/           # SSI injector
├── datadog-apm-library-python/   # Python tracer
├── datadog-apm-library-java/     # Java agent JAR
└── datadog-apm-library-js/       # Node.js tracer
```

### View Traces

Access your traces in Datadog APM:
- **URL**: https://app.datadoghq.com/apm/services?env=dev
- **Services**: `flashcard-service`, `quiz-service`, `progress-service`

## 🎓 Framework Comparison

| Feature | Flask (Python) | Spring Boot (Java) | Express (Node.js) |
|---------|---------------|-------------------|-------------------|
| **Type** | Micro-framework | Full framework | Minimal framework |
| **Paradigm** | Synchronous | Multithreaded | Event-driven |
| **Concurrency Model** | Threading/Asyncio | Thread pools | Single-threaded event loop |
| **Startup Time** | < 1 second | 5-10 seconds | < 1 second |
| **Memory Footprint** | ~30-50 MB | ~200-300 MB | ~50-80 MB |
| **Best For** | Simple APIs | Complex business logic | I/O-heavy operations |
| **Ecosystem** | Extensive | Comprehensive | Massive |
| **Learning Curve** | Easy | Moderate-Steep | Easy |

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
```

### Health Checks

```bash
curl http://localhost:8001/health  # Flashcard
curl http://localhost:8003/health  # Progress
# Quiz service doesn't have /health, check root: curl http://localhost:8002/
```

## 📈 Vocabulary Dataset

- **Total Words**: 1,678
- **Themes**: 35 (abstract, actions, animals, body, business, clothing, colors, communication, cooking, education, emotions, entertainment, family, food, geography, greetings, health, home, law, materials, money, nature, numbers, people, places, qualities, science, shopping, sports, technology, time, transportation, verbs, weather, work)
- **Difficulty Levels**: Beginner, Intermediate, Advanced
- **Source**: Curated for French language learners

## 🛠️ Development

### Project Structure

```
french-app/
├── README.md
├── DEPLOYMENT.md
├── docker-compose.yml (for local dev)
├── db/
│   └── init_comprehensive.sql (1,678 vocabulary entries)
├── flashcard-service/
│   ├── app.py (Flask application)
│   └── requirements.txt
├── quiz-service/
│   ├── pom.xml (Maven config)
│   └── src/main/java/com/frenchcards/quizservice/
├── progress-service/
│   ├── server.js (Express application)
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/ (React components)
    │   └── services/api.js (API client)
    └── package.json
```

### Local Development with Docker

```bash
# For local development, use Docker Compose
docker-compose up --build

# Access at http://localhost:3000
```

## 🔧 Troubleshooting

### Service not responding
```bash
# Check if service is running
ps aux | grep -E '(python3 app.py|node server.js|java.*quiz-service)'

# Check logs
tail -f ~/french_cards/flashcard-service/flashcard.log
tail -f ~/french_cards/progress-service/progress.log
tail -f ~/french_cards/quiz-service/quiz.log
```

### Database connection issues
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Test database connection
PGPASSWORD=frenchpass psql -h localhost -U frenchuser -d french_cards -c "SELECT COUNT(*) FROM flashcards;"
```

### Datadog traces not appearing
```bash
# Check Datadog Agent status
sudo systemctl status datadog-agent

# Verify APM is enabled
sudo datadog-agent status | grep -A 10 "APM Agent"

# Check if processes are instrumented
sudo cat /proc/<pid>/maps | grep datadog
```

## 🎯 Learning Outcomes

This project demonstrates:

- ✅ **Polyglot Microservices** - Python, Java, Node.js working together
- ✅ **Framework Diversity** - Flask, Spring Boot, Express, React
- ✅ **RESTful API Design** - Clean, documented endpoints
- ✅ **Database Design** - Normalized PostgreSQL schema
- ✅ **Modern Frontend** - React with hooks and functional components
- ✅ **Web Speech API** - Browser-based text-to-speech
- ✅ **Observability** - Datadog APM with automatic instrumentation
- ✅ **Cloud Deployment** - AWS EC2 bare metal deployment
- ✅ **Inter-Service Communication** - HTTP-based microservices

## 📝 License

This project is open source and available for educational purposes.

## 👨‍💻 Author

**sarjyusuf**
- Email: syed.sarjeelyusuf@datadoghq.com
- GitHub: [@sarjyusuf](https://github.com/sarjyusuf)

## 🙏 Acknowledgments

- French vocabulary dataset curated from educational resources
- Datadog for APM and observability platform
- Spring Boot, Flask, and Express communities
- React team for excellent documentation

---

**Bonne chance avec votre apprentissage du français!** 🇫🇷  
*(Good luck with your French learning!)*

**Amusez-vous bien!** 🎉  
*(Have fun!)*
