import React, { useState, useEffect } from 'react';
import { progressAPI, quizAPI } from '../services/api';
import './Statistics.css';

function Statistics() {
  const [stats, setStats] = useState(null);
  const [quizHistory, setQuizHistory] = useState([]);
  const [reviewNeeded, setReviewNeeded] = useState([]);
  const [masteredCards, setMasteredCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    setError('');
    
    try {
      const [statsRes, historyRes, reviewRes, masteredRes] = await Promise.all([
        progressAPI.getUserStats(),
        quizAPI.getQuizHistory(),
        progressAPI.getReviewNeeded(0.5),
        progressAPI.getMasteredCards(0.8),
      ]);

      setStats(statsRes.data);
      setQuizHistory(historyRes.data);
      setReviewNeeded(reviewRes.data);
      setMasteredCards(masteredRes.data);
    } catch (err) {
      setError('Failed to load statistics. Please try again.');
      console.error('Error fetching statistics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading statistics...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  const renderOverview = () => {
    if (!stats || !stats.progress) {
      return <div className="no-data">No statistics available yet. Start practicing!</div>;
    }

    const progress = stats.progress;
    const quizStats = stats.quizzes;

    return (
      <div className="overview-section">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📚</div>
            <div className="stat-number">{progress.total_cards_studied || 0}</div>
            <div className="stat-label">Cards Studied</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🔄</div>
            <div className="stat-number">{progress.total_reviews || 0}</div>
            <div className="stat-label">Total Reviews</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-number">{progress.total_correct || 0}</div>
            <div className="stat-label">Correct Answers</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🎯</div>
            <div className="stat-number">
              {progress.average_confidence ? (parseFloat(progress.average_confidence) * 100).toFixed(0) : 0}%
            </div>
            <div className="stat-label">Average Confidence</div>
          </div>

          <div className="stat-card success">
            <div className="stat-icon">⭐</div>
            <div className="stat-number">{progress.mastered_cards || 0}</div>
            <div className="stat-label">Mastered Cards</div>
          </div>

          <div className="stat-card warning">
            <div className="stat-icon">📖</div>
            <div className="stat-number">{progress.struggling_cards || 0}</div>
            <div className="stat-label">Need Review</div>
          </div>
        </div>

        {quizStats && parseInt(quizStats.total_quizzes) > 0 && (
          <div className="quiz-summary card">
            <h3>Quiz Performance</h3>
            <div className="quiz-stats-grid">
              <div className="quiz-stat">
                <span className="quiz-stat-label">Total Quizzes:</span>
                <span className="quiz-stat-value">{quizStats.total_quizzes || 0}</span>
              </div>
              <div className="quiz-stat">
                <span className="quiz-stat-label">Average Score:</span>
                <span className="quiz-stat-value">
                  {quizStats.average_score ? parseFloat(quizStats.average_score).toFixed(1) : 0}%
                </span>
              </div>
              <div className="quiz-stat">
                <span className="quiz-stat-label">Questions Answered:</span>
                <span className="quiz-stat-value">{quizStats.total_questions_answered || 0}</span>
              </div>
              <div className="quiz-stat">
                <span className="quiz-stat-label">Correct Answers:</span>
                <span className="quiz-stat-value">{quizStats.total_correct_answers || 0}</span>
              </div>
            </div>
          </div>
        )}

        {stats.categoryBreakdown && stats.categoryBreakdown.length > 0 && (
          <div className="category-breakdown card">
            <h3>Performance by Category</h3>
            <div className="category-list">
              {stats.categoryBreakdown.map((cat, index) => {
                const confidence = parseFloat(cat.avg_confidence) * 100;
                return (
                  <div key={index} className="category-item">
                    <div className="category-info">
                      <span className="category-name">
                        {cat.category.charAt(0).toUpperCase() + cat.category.slice(1)}
                      </span>
                      <span className="category-count">
                        {cat.cards_studied} cards
                      </span>
                    </div>
                    <div className="confidence-bar-container">
                      <div 
                        className="confidence-bar" 
                        style={{ 
                          width: `${confidence}%`,
                          backgroundColor: confidence >= 80 ? '#28a745' : confidence >= 50 ? '#ffc107' : '#dc3545'
                        }}
                      ></div>
                      <span className="confidence-percentage">{confidence.toFixed(0)}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderQuizHistory = () => {
    if (quizHistory.length === 0) {
      return <div className="no-data card">No quiz history yet. Take your first quiz!</div>;
    }

    return (
      <div className="quiz-history">
        {quizHistory.map((quiz) => (
          <div key={quiz.id} className="quiz-history-item card">
            <div className="quiz-score">
              <div className="quiz-score-number">{quiz.score ? parseFloat(quiz.score).toFixed(0) : 0}%</div>
            </div>
            <div className="quiz-details">
              <div className="quiz-info-row">
                <span className="quiz-label">Date:</span>
                <span>{new Date(quiz.started_at).toLocaleDateString()}</span>
              </div>
              {quiz.category && (
                <div className="quiz-info-row">
                  <span className="quiz-label">Category:</span>
                  <span>{quiz.category}</span>
                </div>
              )}
              <div className="quiz-info-row">
                <span className="quiz-label">Questions:</span>
                <span>{quiz.correct_answers} / {quiz.total_questions}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderReviewNeeded = () => {
    if (reviewNeeded.length === 0) {
      return <div className="no-data card">Great job! No cards need review right now.</div>;
    }

    return (
      <div className="review-list">
        {reviewNeeded.map((card) => (
          <div key={card.id} className="review-card card">
            <div className="card-words">
              <div className="french">{card.french_word}</div>
              <div className="english">{card.english_translation}</div>
            </div>
            <div className="card-stats">
              <span className="card-stat">
                Confidence: {(parseFloat(card.confidence_level) * 100).toFixed(0)}%
              </span>
              <span className="card-stat">
                Seen: {card.times_seen} times
              </span>
              <span className="card-stat">
                Correct: {card.times_correct}/{card.times_seen}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderMastered = () => {
    if (masteredCards.length === 0) {
      return <div className="no-data card">No mastered cards yet. Keep practicing!</div>;
    }

    return (
      <div className="mastered-list">
        {masteredCards.map((card) => (
          <div key={card.id} className="mastered-card card">
            <div className="mastery-badge">⭐</div>
            <div className="card-words">
              <div className="french">{card.french_word}</div>
              <div className="english">{card.english_translation}</div>
            </div>
            <div className="card-stats">
              <span className="card-stat success">
                {(parseFloat(card.confidence_level) * 100).toFixed(0)}% Confidence
              </span>
              <span className="card-stat">
                {card.times_correct}/{card.times_seen} Correct
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="statistics-container">
      <h1 className="page-title">Your Progress Statistics</h1>

      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button 
          className={`tab ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          Quiz History
        </button>
        <button 
          className={`tab ${activeTab === 'review' ? 'active' : ''}`}
          onClick={() => setActiveTab('review')}
        >
          Need Review ({reviewNeeded.length})
        </button>
        <button 
          className={`tab ${activeTab === 'mastered' ? 'active' : ''}`}
          onClick={() => setActiveTab('mastered')}
        >
          Mastered ({masteredCards.length})
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'history' && renderQuizHistory()}
        {activeTab === 'review' && renderReviewNeeded()}
        {activeTab === 'mastered' && renderMastered()}
      </div>
    </div>
  );
}

export default Statistics;


