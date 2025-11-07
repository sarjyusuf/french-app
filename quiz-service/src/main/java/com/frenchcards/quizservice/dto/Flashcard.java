package com.frenchcards.quizservice.dto;

import lombok.Data;

@Data
public class Flashcard {
    private Long id;
    private String french_word;
    private String english_translation;
    private String category;
    private String difficulty_level;
}


