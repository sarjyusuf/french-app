import React, { useState, useEffect } from 'react';
import { flashcardAPI, quizAPI, progressAPI } from '../services/api';
import './Quiz.css';

function Quiz() {
  const [categories, setCategories] = useState([]);
  const [quizConfig, setQuizConfig] = useState({
    category: '',
    difficulty: '',
    numberOfQuestions: 10,
  });
  const [quizSession, setQuizSession] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [quizComplete, setQuizComplete] = useState(false);
  const [finalResults, setFinalResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await flashcardAPI.getCategories();
      setCategories(response.data);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const startQuiz = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await quizAPI.startQuiz(quizConfig);
      setQuizSession(response.data);
      setCurrentQuestionIndex(0);
      setUserAnswer('');
      setFeedback(null);
      setQuizComplete(false);
    } catch (err) {
      setError('Failed to start quiz. Please try again.');
      console.error('Error starting quiz:', err);
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async () => {
    if (!userAnswer.trim()) {
      setError('Please enter an answer');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const currentCard = quizSession.flashcards[currentQuestionIndex];
      
      // Submit answer to quiz service
      const response = await quizAPI.submitAnswer(quizSession.sessionId, {
        flashcardId: currentCard.id,
        answer: userAnswer,
      });

      // Update progress in progress service
      await progressAPI.updateProgress(currentCard.id, response.data.isCorrect);

      setFeedback(response.data);
    } catch (err) {
      setError('Failed to submit answer. Please try again.');
      console.error('Error submitting answer:', err);
    } finally {
      setLoading(false);
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < quizSession.flashcards.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setUserAnswer('');
      setFeedback(null);
      setError('');
    } else {
      completeQuiz();
    }
  };

  const completeQuiz = async () => {
    setLoading(true);
    try {
      const response = await quizAPI.completeQuiz(quizSession.sessionId);
      setFinalResults(response.data);
      setQuizComplete(true);
    } catch (err) {
      setError('Failed to complete quiz. Please try again.');
      console.error('Error completing quiz:', err);
    } finally {
      setLoading(false);
    }
  };

  const resetQuiz = () => {
    setQuizSession(null);
    setCurrentQuestionIndex(0);
    setUserAnswer('');
    setFeedback(null);
    setQuizComplete(false);
    setFinalResults(null);
    setError('');
  };

  if (!quizSession) {
    return (
      <div className="quiz-setup-container">
        <h1 className="page-title">Start a Quiz</h1>
        
        <div className="quiz-setup card">
          <h2>Configure Your Quiz</h2>
          
          <div className="form-group">
            <label htmlFor="category">Category (Optional)</label>
            <select
              id="category"
              value={quizConfig.category}
              onChange={(e) => setQuizConfig({ ...quizConfig, category: e.target.value })}
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="difficulty">Difficulty (Optional)</label>
            <select
              id="difficulty"
              value={quizConfig.difficulty}
              onChange={(e) => setQuizConfig({ ...quizConfig, difficulty: e.target.value })}
            >
              <option value="">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="numberOfQuestions">Number of Questions</label>
            <input
              type="number"
              id="numberOfQuestions"
              min="5"
              max="50"
              value={quizConfig.numberOfQuestions}
              onChange={(e) => setQuizConfig({ ...quizConfig, numberOfQuestions: parseInt(e.target.value) })}
            />
          </div>

          {error && <div className="error">{error}</div>}

          <button 
            className="btn btn-primary btn-large" 
            onClick={startQuiz}
            disabled={loading}
          >
            {loading ? 'Starting...' : 'Start Quiz'}
          </button>
        </div>
      </div>
    );
  }

  if (quizComplete && finalResults) {
    const percentage = (finalResults.score || 0).toFixed(0);
    const passed = percentage >= 70;

    return (
      <div className="quiz-results-container">
        <h1 className="page-title">Quiz Complete! 🎉</h1>
        
        <div className="quiz-results card">
          <div className={`score-display ${passed ? 'passed' : 'failed'}`}>
            <div className="score-number">{percentage}%</div>
            <div className="score-label">Your Score</div>
          </div>

          <div className="results-details">
            <div className="result-item">
              <span className="result-label">Correct Answers:</span>
              <span className="result-value">{finalResults.correctAnswers} / {finalResults.totalQuestions}</span>
            </div>
            {finalResults.category && (
              <div className="result-item">
                <span className="result-label">Category:</span>
                <span className="result-value">{finalResults.category}</span>
              </div>
            )}
          </div>

          <div className="results-actions">
            <button className="btn btn-primary" onClick={resetQuiz}>
              Take Another Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentCard = quizSession.flashcards[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quizSession.flashcards.length) * 100;

  return (
    <div className="quiz-container">
      <h1 className="page-title">Quiz in Progress</h1>
      
      <div className="quiz-progress">
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }}></div>
        </div>
        <div className="progress-text">
          Question {currentQuestionIndex + 1} of {quizSession.flashcards.length}
        </div>
      </div>

      <div className="quiz-question card">
        <h2 className="question-title">Translate this French word:</h2>
        <div className="french-word-display">{currentCard.french_word}</div>

        {!feedback ? (
          <>
            <div className="answer-input-group">
              <input
                type="text"
                className="answer-input"
                placeholder="Enter English translation..."
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && submitAnswer()}
                disabled={loading}
                autoFocus
              />
            </div>

            {error && <div className="error">{error}</div>}

            <button 
              className="btn btn-primary btn-large" 
              onClick={submitAnswer}
              disabled={loading || !userAnswer.trim()}
            >
              {loading ? 'Checking...' : 'Submit Answer'}
            </button>
          </>
        ) : (
          <div className={`feedback ${feedback.isCorrect ? 'correct' : 'incorrect'}`}>
            <div className="feedback-icon">
              {feedback.isCorrect ? '✅' : '❌'}
            </div>
            <div className="feedback-message">
              {feedback.isCorrect ? 'Correct!' : 'Incorrect'}
            </div>
            <div className="feedback-details">
              <div><strong>Your answer:</strong> {feedback.userAnswer}</div>
              {!feedback.isCorrect && (
                <div><strong>Correct answer:</strong> {feedback.correctAnswer}</div>
              )}
            </div>
            <button className="btn btn-primary btn-large" onClick={nextQuestion}>
              {currentQuestionIndex < quizSession.flashcards.length - 1 ? 'Next Question' : 'Finish Quiz'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Quiz;


