# Architecture Documentation

## System Overview

The French Flashcards application is built as a distributed microservices system with each service having a specific responsibility. This architecture demonstrates modern cloud-native application design principles.

## Service Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                       │
│                         User's Browser                                │
│                                                                       │
└───────────────────────────┬───────────────────────────────────────────┘
                            │
                            │ HTTP
                            ▼
┌─────────────────────────────────────────────────────────────────────┐
│                                                                       │
│                    Frontend Service (React)                           │
│                         Port 3000                                     │
│                                                                       │
│  Components:                                                          │
│  - Home Page                                                          │
│  - Flashcard Browser (with flip animation)                           │
│  - Quiz Interface (interactive Q&A)                                  │
│  - Statistics Dashboard (charts & progress)                          │
│                                                                       │
└────────┬──────────────────┬──────────────────┬───────────────────────┘
         │                  │                  │
         │ REST API         │ REST API         │ REST API
         │                  │                  │
    ┌────▼─────────┐   ┌────▼─────────┐  ┌────▼─────────────┐
    │              │   │              │  │                  │
    │  Flashcard   │   │     Quiz     │  │    Progress      │
    │   Service    │   │   Service    │  │    Service       │
    │              │   │              │  │                  │
    │ Python/Flask │   │ Java/Spring  │  │ Node.js/Express  │
    │  Port 8001   │   │  Port 8002   │  │   Port 8003      │
    │              │   │              │  │                  │
    └──────┬───────┘   └──────┬───────┘  └────────┬─────────┘
           │                  │                    │
           │                  │                    │
           │  PostgreSQL      │  JDBC              │  pg driver
           │  Connection      │  Connection        │  Connection
           │                  │                    │
           └──────────────────┼────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │                 │
                    │   PostgreSQL    │
                    │   Database      │
                    │   Port 5432     │
                    │                 │
                    │  Tables:        │
                    │  - flashcards   │
                    │  - quiz_sessions│
                    │  - quiz_answers │
                    │  - user_progress│
                    │                 │
                    └─────────────────┘

                 Observability Layer
    ┌─────────────────────────────────────────┐
    │                                         │
    │  All services instrumented with         │
    │  OpenTelemetry (OTLP format)            │
    │                                         │
    │  Traces sent to Jaeger (or Datadog)     │
    │                                         │
    └─────────────────────────────────────────┘
                         │
                         ▼
                ┌─────────────────┐
                │                 │
                │  Jaeger UI      │
                │  Port 16686     │
                │                 │
                │  Trace Analysis │
                │  & Visualization│
                │                 │
                └─────────────────┘
```

## Service Responsibilities

### 1. Flashcard Service (Python/Flask)

**Purpose**: Manages the flashcard data and CRUD operations

**Responsibilities**:
- Create, read, update, delete flashcards
- Filter flashcards by category and difficulty
- Retrieve available categories
- Serve flashcard data to other services

**Technology Stack**:
- Python 3.11
- Flask web framework
- psycopg2 for PostgreSQL
- OpenTelemetry for tracing

**Key Endpoints**:
```
GET    /api/flashcards              # List all cards
GET    /api/flashcards/:id          # Get one card
POST   /api/flashcards              # Create card
PUT    /api/flashcards/:id          # Update card
DELETE /api/flashcards/:id          # Delete card
GET    /api/categories              # List categories
```

### 2. Quiz Service (Java/Spring Boot)

**Purpose**: Orchestrates quiz sessions and validates answers

**Responsibilities**:
- Create quiz sessions with selected parameters
- Fetch flashcards from Flashcard Service
- Validate user answers
- Calculate scores
- Store quiz history
- Trigger progress updates

**Technology Stack**:
- Java 17
- Spring Boot 3.x
- Spring Data JPA
- RestTemplate for inter-service calls
- OpenTelemetry for tracing

**Key Endpoints**:
```
POST   /api/quiz/start                    # Start new quiz
POST   /api/quiz/sessions/:id/answer      # Submit answer
POST   /api/quiz/sessions/:id/complete    # Complete quiz
GET    /api/quiz/sessions/:id             # Get session
GET    /api/quiz/history                  # User history
```

**Inter-Service Communication**:
- Calls Flashcard Service to retrieve flashcards for quiz
- Synchronous REST API calls

### 3. Progress Service (Node.js/Express)

**Purpose**: Tracks user learning progress and generates statistics

**Responsibilities**:
- Track individual flashcard progress
- Calculate confidence levels (correct/total attempts)
- Generate learning statistics
- Identify cards needing review
- Identify mastered cards
- Aggregate quiz performance data

**Technology Stack**:
- Node.js 18
- Express web framework
- pg (node-postgres) for PostgreSQL
- OpenTelemetry for tracing

**Key Endpoints**:
```
GET    /api/progress/:userId                     # All progress
GET    /api/progress/:userId/flashcard/:id       # Card progress
POST   /api/progress/:userId/flashcard/:id       # Update progress
GET    /api/progress/:userId/stats               # Statistics
GET    /api/progress/:userId/review-needed       # Cards to review
GET    /api/progress/:userId/mastered            # Mastered cards
```

**Confidence Calculation**:
```javascript
confidence_level = times_correct / times_seen
// Example: 8 correct out of 10 attempts = 0.80 (80%)
```

### 4. Frontend (React)

**Purpose**: User interface and experience

**Responsibilities**:
- Present flashcards with flip animation
- Provide quiz interface with immediate feedback
- Display statistics and progress charts
- Handle all user interactions
- Communicate with backend services

**Technology Stack**:
- React 18
- React Router for navigation
- Axios for HTTP requests
- CSS3 for styling and animations

**Pages**:
- **Home**: Welcome page with feature overview
- **Flashcards**: Browse and filter flashcards
- **Quiz**: Interactive quiz interface
- **Statistics**: Progress tracking and analytics

### 5. Database (PostgreSQL)

**Purpose**: Centralized data persistence

**Schema**:

```sql
flashcards (
  id SERIAL PRIMARY KEY,
  french_word VARCHAR(255),
  english_translation VARCHAR(255),
  category VARCHAR(100),
  difficulty_level VARCHAR(20),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)

quiz_sessions (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(100),
  category VARCHAR(100),
  total_questions INTEGER,
  correct_answers INTEGER,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  score DECIMAL(5,2)
)

quiz_answers (
  id SERIAL PRIMARY KEY,
  session_id INTEGER REFERENCES quiz_sessions,
  flashcard_id INTEGER REFERENCES flashcards,
  user_answer VARCHAR(255),
  is_correct BOOLEAN,
  answered_at TIMESTAMP
)

user_progress (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(100),
  flashcard_id INTEGER REFERENCES flashcards,
  times_seen INTEGER,
  times_correct INTEGER,
  last_seen_at TIMESTAMP,
  confidence_level DECIMAL(3,2)
)
```

## Communication Patterns

### Synchronous REST API Calls

```
Quiz Service → Flashcard Service
  - GET /api/flashcards (with filters)
  - GET /api/flashcards/:id
  
Frontend → All Services
  - All API endpoints
```

### Database Access Pattern

- **Shared Database**: All services access the same PostgreSQL instance
- **Service-specific tables**: Each service primarily manages its own tables
- **Read-across**: Services can read from other tables (e.g., Progress reads quiz_sessions)

## Observability & Tracing

### OpenTelemetry Integration

All services are instrumented with OpenTelemetry:

1. **Automatic instrumentation**:
   - HTTP requests/responses
   - Database queries
   - Inter-service calls

2. **Manual instrumentation**:
   - Business logic spans
   - Custom attributes (e.g., user_id, session_id)

3. **Trace propagation**:
   - Context propagated across service boundaries
   - Full request traces visible in Jaeger

### Example Trace Flow

```
User takes quiz → Frontend sends request
  ↓
Quiz Service receives request [quiz-service span]
  ↓
Quiz Service calls Flashcard Service [HTTP client span]
  ↓
Flashcard Service queries database [db query span]
  ↓
Response flows back through services
  ↓
All spans linked in single trace
```

### Datadog Compatibility

The OTLP (OpenTelemetry Protocol) format used is fully compatible with Datadog:
- Traces can be sent directly to Datadog Agent
- Service maps automatically generated
- APM metrics calculated
- Distributed tracing visualization

## Deployment Considerations

### Local Development (Docker Compose)

- All services containerized
- Automatic service discovery via Docker networking
- Volume mounts for development
- Hot-reload enabled where possible

### Production (AWS EC2)

**Recommended Architecture**:
```
[Load Balancer]
      ↓
[EC2 with Docker Compose]
      ↓
[RDS PostgreSQL]
```

**Or Kubernetes**:
```
[Ingress]
      ↓
[Service Mesh]
      ↓
[Pods for each service]
      ↓
[RDS PostgreSQL]
```

### Scaling Considerations

**Horizontal Scaling**:
- All services are stateless (except DB)
- Can run multiple instances behind load balancer
- Database can be scaled separately

**Service Independence**:
- Services can be deployed independently
- Rolling updates possible
- Fault isolation

## Security Considerations

**Current State** (Development):
- No authentication/authorization
- Open ports
- Default credentials

**Production Requirements**:
- Implement JWT or OAuth2 authentication
- Add API gateway (Kong, Ambassador)
- Use secrets management (AWS Secrets Manager)
- Enable HTTPS/TLS
- Implement rate limiting
- Add CORS restrictions
- Use managed PostgreSQL with encryption

## Data Flow Examples

### Taking a Quiz

```
1. User clicks "Start Quiz" on Frontend
2. Frontend → POST /api/quiz/start → Quiz Service
3. Quiz Service → GET /api/flashcards?category=X → Flashcard Service
4. Flashcard Service → Query PostgreSQL
5. PostgreSQL → Return flashcards
6. Flashcard Service → Return JSON to Quiz Service
7. Quiz Service → Create session in quiz_sessions table
8. Quiz Service → Return session + flashcards to Frontend
9. Frontend → Display first question

[User answers question]

10. Frontend → POST /api/quiz/sessions/:id/answer → Quiz Service
11. Quiz Service → Validate answer
12. Quiz Service → Save to quiz_answers table
13. Quiz Service → Return feedback to Frontend
14. Frontend → POST /api/progress/:userId/flashcard/:id → Progress Service
15. Progress Service → Update user_progress table
16. Progress Service → Return updated stats

[Repeat for each question]

17. Frontend → POST /api/quiz/sessions/:id/complete → Quiz Service
18. Quiz Service → Calculate final score
19. Quiz Service → Update quiz_sessions table
20. Frontend → Display results
```

### Viewing Statistics

```
1. User navigates to Statistics page
2. Frontend makes parallel requests:
   - GET /api/progress/:userId/stats → Progress Service
   - GET /api/quiz/history → Quiz Service
   - GET /api/progress/:userId/review-needed → Progress Service
   - GET /api/progress/:userId/mastered → Progress Service
3. Each service queries PostgreSQL
4. Services return aggregated data
5. Frontend renders charts and statistics
```

## Technology Choices Rationale

| Choice | Reason |
|--------|--------|
| **Python for Flashcard Service** | Fast development, excellent for CRUD APIs, great PostgreSQL support |
| **Java for Quiz Service** | Strong typing for business logic, excellent for complex validation, enterprise-grade |
| **Node.js for Progress Service** | Async I/O perfect for stats aggregation, fast JSON processing |
| **React for Frontend** | Component reusability, great ecosystem, modern UX |
| **PostgreSQL** | ACID compliance, relational data, excellent indexing |
| **Docker Compose** | Simple local orchestration, consistent environments |
| **OpenTelemetry** | Industry standard, vendor-neutral, Datadog compatible |

## Future Enhancements

1. **Authentication & Authorization**
   - User registration/login
   - JWT tokens
   - Role-based access control

2. **Event-Driven Architecture**
   - Kafka or RabbitMQ for async communication
   - Event sourcing for progress tracking

3. **Caching Layer**
   - Redis for flashcard caching
   - Improved performance

4. **API Gateway**
   - Single entry point
   - Rate limiting
   - Request transformation

5. **Advanced Features**
   - Spaced repetition algorithm
   - Audio pronunciation
   - Image associations
   - Social features (leaderboards)

6. **Infrastructure**
   - Kubernetes deployment
   - CI/CD pipeline
   - Auto-scaling
   - Blue-green deployments

---

This architecture provides a solid foundation for a scalable, maintainable microservices application while demonstrating modern development practices and cloud-native principles.


