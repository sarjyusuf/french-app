package com.frenchcards.quizservice.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class QuizSessionResponse {
    private Long sessionId;
    private String category;
    private Integer totalQuestions;
    private Integer correctAnswers;
    private BigDecimal score;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private List<Flashcard> flashcards;
    private Boolean isComplete;
}


