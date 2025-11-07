import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

function Home() {
  return (
    <div className="home-container">
      <div className="hero-section">
        <h1 className="hero-title">Welcome to French Flashcards! 🇫🇷</h1>
        <p className="hero-subtitle">
          Learn French so you know what Bertrand's really saying at the office
        </p>
        
        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon">📚</div>
            <h3>Learn Vocabulary</h3>
            <p>Browse and study French words organized by categories</p>
            <Link to="/flashcards" className="btn btn-primary">View Flashcards</Link>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">🎯</div>
            <h3>Take Quizzes</h3>
            <p>Test your knowledge with interactive quizzes</p>
            <Link to="/quiz" className="btn btn-primary">Start Quiz</Link>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Track Progress</h3>
            <p>Monitor your learning journey and see your improvements</p>
            <Link to="/stats" className="btn btn-primary">View Statistics</Link>
          </div>
        </div>
      </div>
      
      <div className="info-section">
        <h2>How It Works</h2>
        <div className="steps">
          <div className="step">
            <div className="step-number">1</div>
            <h4>Browse Flashcards</h4>
            <p>Explore our collection of French vocabulary words across different categories</p>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <h4>Practice with Quizzes</h4>
            <p>Take quizzes to test your knowledge and reinforce learning</p>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <h4>Track Your Progress</h4>
            <p>Monitor your performance and identify areas for improvement</p>
          </div>
        </div>
      </div>
      
      <div className="tech-section">
        <h3>🚀 Built with Microservices Architecture</h3>
        <p>This application uses a distributed system with multiple services:</p>
        <div className="tech-badges">
          <span className="tech-badge">🐍 Python (Flask)</span>
          <span className="tech-badge">☕ Java (Spring Boot)</span>
          <span className="tech-badge">🟢 Node.js (Express)</span>
          <span className="tech-badge">⚛️ React</span>
          <span className="tech-badge">🐘 PostgreSQL</span>
          <span className="tech-badge">🔍 OpenTelemetry</span>
        </div>
      </div>
    </div>
  );
}

export default Home;

