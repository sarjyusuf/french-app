package com.frenchcards.quizservice.dto;

import lombok.Data;

@Data
public class QuizRequest {
    private String category;
    private String difficulty;
    private Integer numberOfQuestions = 10;
}


