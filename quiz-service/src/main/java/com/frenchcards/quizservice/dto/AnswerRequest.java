package com.frenchcards.quizservice.dto;

import lombok.Data;

@Data
public class AnswerRequest {
    private Long flashcardId;
    private String answer;
}


