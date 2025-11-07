import axios from 'axios';

const FLASHCARD_SERVICE = process.env.REACT_APP_FLASHCARD_SERVICE || 'http://localhost:8001';
const QUIZ_SERVICE = process.env.REACT_APP_QUIZ_SERVICE || 'http://localhost:8002';
const PROGRESS_SERVICE = process.env.REACT_APP_PROGRESS_SERVICE || 'http://localhost:8003';

const USER_ID = 'default_user'; // In a real app, this would come from authentication

// Flashcard Service API
export const flashcardAPI = {
  getAllFlashcards: (params = {}) => 
    axios.get(`${FLASHCARD_SERVICE}/api/flashcards`, { params }),
  
  getFlashcard: (id) => 
    axios.get(`${FLASHCARD_SERVICE}/api/flashcards/${id}`),
  
  createFlashcard: (data) => 
    axios.post(`${FLASHCARD_SERVICE}/api/flashcards`, data),
  
  updateFlashcard: (id, data) => 
    axios.put(`${FLASHCARD_SERVICE}/api/flashcards/${id}`, data),
  
  deleteFlashcard: (id) => 
    axios.delete(`${FLASHCARD_SERVICE}/api/flashcards/${id}`),
  
  getCategories: () => 
    axios.get(`${FLASHCARD_SERVICE}/api/categories`),
  
  getThemes: () => 
    axios.get(`${FLASHCARD_SERVICE}/api/themes`),
};

// Quiz Service API
export const quizAPI = {
  startQuiz: (data) => 
    axios.post(`${QUIZ_SERVICE}/api/quiz/start`, data),
  
  submitAnswer: (sessionId, data) => 
    axios.post(`${QUIZ_SERVICE}/api/quiz/sessions/${sessionId}/answer`, data),
  
  completeQuiz: (sessionId) => 
    axios.post(`${QUIZ_SERVICE}/api/quiz/sessions/${sessionId}/complete`),
  
  getQuizSession: (sessionId) => 
    axios.get(`${QUIZ_SERVICE}/api/quiz/sessions/${sessionId}`),
  
  getQuizHistory: (userId = USER_ID) => 
    axios.get(`${QUIZ_SERVICE}/api/quiz/history`, { params: { userId } }),
};

// Progress Service API
export const progressAPI = {
  getUserProgress: (userId = USER_ID) => 
    axios.get(`${PROGRESS_SERVICE}/api/progress/${userId}`),
  
  getFlashcardProgress: (flashcardId, userId = USER_ID) => 
    axios.get(`${PROGRESS_SERVICE}/api/progress/${userId}/flashcard/${flashcardId}`),
  
  updateProgress: (flashcardId, isCorrect, userId = USER_ID) => 
    axios.post(`${PROGRESS_SERVICE}/api/progress/${userId}/flashcard/${flashcardId}`, { isCorrect }),
  
  getUserStats: (userId = USER_ID) => 
    axios.get(`${PROGRESS_SERVICE}/api/progress/${userId}/stats`),
  
  getReviewNeeded: (threshold = 0.5, userId = USER_ID) => 
    axios.get(`${PROGRESS_SERVICE}/api/progress/${userId}/review-needed`, { params: { threshold } }),
  
  getMasteredCards: (threshold = 0.8, userId = USER_ID) => 
    axios.get(`${PROGRESS_SERVICE}/api/progress/${userId}/mastered`, { params: { threshold } }),
  
  deleteProgress: (userId = USER_ID) => 
    axios.delete(`${PROGRESS_SERVICE}/api/progress/${userId}`),
};

export { USER_ID };


