package com.frenchcards.quizservice.controller;

import com.frenchcards.quizservice.dto.*;
import com.frenchcards.quizservice.model.QuizSession;
import com.frenchcards.quizservice.service.QuizService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/quiz")
@CrossOrigin(origins = "*")
public class QuizController {
    
    @Autowired
    private QuizService quizService;
    
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> healthCheck() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "healthy");
        response.put("service", "quiz-service");
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/start")
    public ResponseEntity<QuizSessionResponse> startQuiz(@RequestBody QuizRequest request) {
        QuizSessionResponse response = quizService.startQuiz(request);
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/sessions/{sessionId}/answer")
    public ResponseEntity<Map<String, Object>> submitAnswer(
            @PathVariable Long sessionId,
            @RequestBody AnswerRequest answerRequest) {
        Map<String, Object> response = quizService.submitAnswer(sessionId, answerRequest);
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/sessions/{sessionId}/complete")
    public ResponseEntity<QuizSessionResponse> completeQuiz(@PathVariable Long sessionId) {
        QuizSessionResponse response = quizService.completeQuiz(sessionId);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/sessions/{sessionId}")
    public ResponseEntity<QuizSession> getQuizSession(@PathVariable Long sessionId) {
        QuizSession session = quizService.getQuizSession(sessionId);
        return ResponseEntity.ok(session);
    }
    
    @GetMapping("/history")
    public ResponseEntity<List<QuizSession>> getQuizHistory(
            @RequestParam(defaultValue = "default_user") String userId) {
        List<QuizSession> history = quizService.getUserQuizHistory(userId);
        return ResponseEntity.ok(history);
    }
}


