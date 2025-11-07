package com.frenchcards.quizservice.service;

import com.frenchcards.quizservice.dto.*;
import com.frenchcards.quizservice.model.QuizAnswer;
import com.frenchcards.quizservice.model.QuizSession;
import com.frenchcards.quizservice.repository.QuizAnswerRepository;
import com.frenchcards.quizservice.repository.QuizSessionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class QuizService {
    
    @Autowired
    private QuizSessionRepository quizSessionRepository;
    
    @Autowired
    private QuizAnswerRepository quizAnswerRepository;
    
    @Autowired
    private RestTemplate restTemplate;
    
    @Value("${flashcard.service.url}")
    private String flashcardServiceUrl;
    
    public QuizSessionResponse startQuiz(QuizRequest request) {
        // Fetch flashcards from flashcard service
        String url = flashcardServiceUrl + "/api/flashcards";
        Map<String, String> params = new HashMap<>();
        
        if (request.getCategory() != null) {
            url += "?category=" + request.getCategory();
        }
        if (request.getDifficulty() != null) {
            url += (url.contains("?") ? "&" : "?") + "difficulty=" + request.getDifficulty();
        }
        url += (url.contains("?") ? "&" : "?") + "limit=" + request.getNumberOfQuestions();
        
        ResponseEntity<List<Flashcard>> response = restTemplate.exchange(
            url,
            HttpMethod.GET,
            null,
            new ParameterizedTypeReference<List<Flashcard>>() {}
        );
        
        List<Flashcard> flashcards = response.getBody();
        
        if (flashcards == null || flashcards.isEmpty()) {
            throw new RuntimeException("No flashcards found for the given criteria");
        }
        
        // Create quiz session
        QuizSession session = new QuizSession();
        session.setCategory(request.getCategory());
        session.setTotalQuestions(flashcards.size());
        session = quizSessionRepository.save(session);
        
        // Prepare response
        QuizSessionResponse sessionResponse = new QuizSessionResponse();
        sessionResponse.setSessionId(session.getId());
        sessionResponse.setCategory(session.getCategory());
        sessionResponse.setTotalQuestions(session.getTotalQuestions());
        sessionResponse.setFlashcards(flashcards);
        sessionResponse.setIsComplete(false);
        sessionResponse.setStartedAt(session.getStartedAt());
        
        return sessionResponse;
    }
    
    public Map<String, Object> submitAnswer(Long sessionId, AnswerRequest answerRequest) {
        // Get session
        QuizSession session = quizSessionRepository.findById(sessionId)
            .orElseThrow(() -> new RuntimeException("Quiz session not found"));
        
        // Get flashcard details
        String url = flashcardServiceUrl + "/api/flashcards/" + answerRequest.getFlashcardId();
        Flashcard flashcard = restTemplate.getForObject(url, Flashcard.class);
        
        if (flashcard == null) {
            throw new RuntimeException("Flashcard not found");
        }
        
        // Check answer (case-insensitive)
        boolean isCorrect = flashcard.getEnglish_translation()
            .trim()
            .equalsIgnoreCase(answerRequest.getAnswer().trim());
        
        // Save answer
        QuizAnswer quizAnswer = new QuizAnswer();
        quizAnswer.setSessionId(sessionId);
        quizAnswer.setFlashcardId(answerRequest.getFlashcardId());
        quizAnswer.setUserAnswer(answerRequest.getAnswer());
        quizAnswer.setIsCorrect(isCorrect);
        quizAnswerRepository.save(quizAnswer);
        
        // Update session if correct
        if (isCorrect) {
            session.setCorrectAnswers(session.getCorrectAnswers() + 1);
            quizSessionRepository.save(session);
        }
        
        // Prepare response
        Map<String, Object> response = new HashMap<>();
        response.put("isCorrect", isCorrect);
        response.put("correctAnswer", flashcard.getEnglish_translation());
        response.put("userAnswer", answerRequest.getAnswer());
        
        return response;
    }
    
    public QuizSessionResponse completeQuiz(Long sessionId) {
        QuizSession session = quizSessionRepository.findById(sessionId)
            .orElseThrow(() -> new RuntimeException("Quiz session not found"));
        
        // Calculate score
        BigDecimal score = BigDecimal.ZERO;
        if (session.getTotalQuestions() > 0) {
            score = BigDecimal.valueOf(session.getCorrectAnswers())
                .multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(session.getTotalQuestions()), 2, RoundingMode.HALF_UP);
        }
        
        session.setScore(score);
        session.setCompletedAt(LocalDateTime.now());
        session = quizSessionRepository.save(session);
        
        // Prepare response
        QuizSessionResponse response = new QuizSessionResponse();
        response.setSessionId(session.getId());
        response.setCategory(session.getCategory());
        response.setTotalQuestions(session.getTotalQuestions());
        response.setCorrectAnswers(session.getCorrectAnswers());
        response.setScore(session.getScore());
        response.setStartedAt(session.getStartedAt());
        response.setCompletedAt(session.getCompletedAt());
        response.setIsComplete(true);
        
        return response;
    }
    
    public QuizSession getQuizSession(Long sessionId) {
        return quizSessionRepository.findById(sessionId)
            .orElseThrow(() -> new RuntimeException("Quiz session not found"));
    }
    
    public List<QuizSession> getUserQuizHistory(String userId) {
        return quizSessionRepository.findByUserIdOrderByStartedAtDesc(userId);
    }
}


