/**
 * Progress Service - Node.js/Express
 * Tracks user progress and statistics
 */

const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 8003;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://frenchuser:frenchpass@localhost:5432/french_cards',
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'progress-service' });
});

// Get user progress for all flashcards
app.get('/api/progress/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const result = await pool.query(
      `SELECT up.*, f.french_word, f.english_translation, f.category, f.difficulty_level
       FROM user_progress up
       JOIN flashcards f ON up.flashcard_id = f.id
       WHERE up.user_id = $1
       ORDER BY up.last_seen_at DESC`,
      [userId]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching user progress:', error);
    res.status(500).json({ error: 'Failed to fetch user progress' });
  }
});

// Get progress for a specific flashcard
app.get('/api/progress/:userId/flashcard/:flashcardId', async (req, res) => {
  try {
    const { userId, flashcardId } = req.params;
    
    const result = await pool.query(
      'SELECT * FROM user_progress WHERE user_id = $1 AND flashcard_id = $2',
      [userId, flashcardId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Progress not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching flashcard progress:', error);
    res.status(500).json({ error: 'Failed to fetch flashcard progress' });
  }
});

// Update progress for a flashcard
app.post('/api/progress/:userId/flashcard/:flashcardId', async (req, res) => {
  try {
    const { userId, flashcardId } = req.params;
    const { isCorrect } = req.body;
    
    // Check if progress exists
    const existingProgress = await pool.query(
      'SELECT * FROM user_progress WHERE user_id = $1 AND flashcard_id = $2',
      [userId, flashcardId]
    );
    
    let result;
    
    if (existingProgress.rows.length === 0) {
      // Create new progress entry
      result = await pool.query(
        `INSERT INTO user_progress (user_id, flashcard_id, times_seen, times_correct, confidence_level)
         VALUES ($1, $2, 1, $3, $4)
         RETURNING *`,
        [userId, flashcardId, isCorrect ? 1 : 0, isCorrect ? 1.0 : 0.0]
      );
    } else {
      // Update existing progress
      const current = existingProgress.rows[0];
      const newTimesSeen = current.times_seen + 1;
      const newTimesCorrect = current.times_correct + (isCorrect ? 1 : 0);
      const newConfidence = parseFloat((newTimesCorrect / newTimesSeen).toFixed(2));
      
      result = await pool.query(
        `UPDATE user_progress
         SET times_seen = $1, times_correct = $2, confidence_level = $3, last_seen_at = CURRENT_TIMESTAMP
         WHERE user_id = $4 AND flashcard_id = $5
         RETURNING *`,
        [newTimesSeen, newTimesCorrect, newConfidence, userId, flashcardId]
      );
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating progress:', error);
    res.status(500).json({ error: 'Failed to update progress' });
  }
});

// Get overall statistics for a user
app.get('/api/progress/:userId/stats', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Get progress statistics
    const progressStats = await pool.query(
      `SELECT 
        COUNT(*) as total_cards_studied,
        SUM(times_seen) as total_reviews,
        SUM(times_correct) as total_correct,
        AVG(confidence_level) as average_confidence,
        COUNT(CASE WHEN confidence_level >= 0.8 THEN 1 END) as mastered_cards,
        COUNT(CASE WHEN confidence_level < 0.5 THEN 1 END) as struggling_cards
       FROM user_progress
       WHERE user_id = $1`,
      [userId]
    );
    
    // Get quiz statistics
    const quizStats = await pool.query(
      `SELECT 
        COUNT(*) as total_quizzes,
        AVG(score) as average_score,
        SUM(total_questions) as total_questions_answered,
        SUM(correct_answers) as total_correct_answers
       FROM quiz_sessions
       WHERE user_id = $1 AND completed_at IS NOT NULL`,
      [userId]
    );
    
    // Get category breakdown
    const categoryBreakdown = await pool.query(
      `SELECT 
        f.category,
        COUNT(*) as cards_studied,
        AVG(up.confidence_level) as avg_confidence
       FROM user_progress up
       JOIN flashcards f ON up.flashcard_id = f.id
       WHERE up.user_id = $1
       GROUP BY f.category
       ORDER BY avg_confidence DESC`,
      [userId]
    );
    
    const stats = {
      progress: progressStats.rows[0],
      quizzes: quizStats.rows[0],
      categoryBreakdown: categoryBreakdown.rows,
    };
    
    res.json(stats);
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({ error: 'Failed to fetch user statistics' });
  }
});

// Get cards that need review (low confidence)
app.get('/api/progress/:userId/review-needed', async (req, res) => {
  try {
    const { userId } = req.params;
    const threshold = parseFloat(req.query.threshold) || 0.5;
    
    const result = await pool.query(
      `SELECT up.*, f.french_word, f.english_translation, f.category, f.difficulty_level
       FROM user_progress up
       JOIN flashcards f ON up.flashcard_id = f.id
       WHERE up.user_id = $1 AND up.confidence_level < $2
       ORDER BY up.confidence_level ASC, up.last_seen_at ASC
       LIMIT 20`,
      [userId, threshold]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching cards needing review:', error);
    res.status(500).json({ error: 'Failed to fetch cards needing review' });
  }
});

// Get mastered cards
app.get('/api/progress/:userId/mastered', async (req, res) => {
  try {
    const { userId } = req.params;
    const threshold = parseFloat(req.query.threshold) || 0.8;
    
    const result = await pool.query(
      `SELECT up.*, f.french_word, f.english_translation, f.category, f.difficulty_level
       FROM user_progress up
       JOIN flashcards f ON up.flashcard_id = f.id
       WHERE up.user_id = $1 AND up.confidence_level >= $2
       ORDER BY up.confidence_level DESC`,
      [userId, threshold]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching mastered cards:', error);
    res.status(500).json({ error: 'Failed to fetch mastered cards' });
  }
});

// Delete user progress (reset)
app.delete('/api/progress/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    await pool.query('DELETE FROM user_progress WHERE user_id = $1', [userId]);
    
    res.json({ message: 'User progress deleted successfully' });
  } catch (error) {
    console.error('Error deleting user progress:', error);
    res.status(500).json({ error: 'Failed to delete user progress' });
  }
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Progress service running on port ${PORT}`);
});

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  await pool.end();
  process.exit(0);
});


