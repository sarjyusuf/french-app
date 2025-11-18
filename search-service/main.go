package main

import (
	"database/sql"
	"fmt"
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	_ "github.com/lib/pq"
)

type Flashcard struct {
	ID                 int       `json:"id"`
	FrenchWord         string    `json:"french_word"`
	EnglishTranslation string    `json:"english_translation"`
	Category           string    `json:"category"`
	DifficultyLevel    string    `json:"difficulty_level"`
	CreatedAt          time.Time `json:"created_at"`
}

type SearchResult struct {
	Results []Flashcard `json:"results"`
	Count   int         `json:"count"`
	Query   string      `json:"query"`
}

type AutocompleteResult struct {
	Suggestions []string `json:"suggestions"`
}

var db *sql.DB

func main() {
	// Database connection
	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		dbURL = "postgresql://frenchuser:frenchpass@localhost:5432/french_cards?sslmode=disable"
	}

	var err error
	db, err = sql.Open("postgres", dbURL)
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}
	defer db.Close()

	// Test connection
	if err = db.Ping(); err != nil {
		log.Fatal("Failed to ping database:", err)
	}
	log.Println("✅ Connected to PostgreSQL database")

	// Setup Gin
	gin.SetMode(gin.ReleaseMode)
	r := gin.Default()

	// CORS configuration
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST"},
		AllowHeaders:     []string{"Origin", "Content-Type"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	// Routes
	r.GET("/health", healthCheck)
	r.GET("/api/search", search)
	r.GET("/api/search/autocomplete", autocomplete)
	r.GET("/api/search/fuzzy", fuzzySearch)
	r.GET("/api/search/category/:category", searchByCategory)

	// Start server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8004"
	}

	log.Printf("🚀 Search Service starting on port %s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}

func healthCheck(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"status":  "healthy",
		"service": "search-service",
	})
}

// Full-text search
func search(c *gin.Context) {
	query := c.Query("q")
	if query == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "query parameter 'q' is required"})
		return
	}

	limit := c.DefaultQuery("limit", "50")
	
	searchTerm := "%" + strings.ToLower(query) + "%"
	
	rows, err := db.Query(`
		SELECT id, french_word, english_translation, category, difficulty_level, created_at
		FROM flashcards
		WHERE LOWER(french_word) LIKE $1 
		   OR LOWER(english_translation) LIKE $1
		   OR LOWER(category) LIKE $1
		ORDER BY 
			CASE 
				WHEN LOWER(french_word) = LOWER($2) THEN 1
				WHEN LOWER(english_translation) = LOWER($2) THEN 2
				WHEN LOWER(french_word) LIKE $2 || '%' THEN 3
				WHEN LOWER(english_translation) LIKE $2 || '%' THEN 4
				ELSE 5
			END,
			french_word
		LIMIT $3
	`, searchTerm, strings.ToLower(query), limit)
	
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var results []Flashcard
	for rows.Next() {
		var card Flashcard
		if err := rows.Scan(&card.ID, &card.FrenchWord, &card.EnglishTranslation, 
			&card.Category, &card.DifficultyLevel, &card.CreatedAt); err != nil {
			continue
		}
		results = append(results, card)
	}

	c.JSON(http.StatusOK, SearchResult{
		Results: results,
		Count:   len(results),
		Query:   query,
	})
}

// Autocomplete suggestions
func autocomplete(c *gin.Context) {
	query := c.Query("q")
	if query == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "query parameter 'q' is required"})
		return
	}

	searchTerm := strings.ToLower(query) + "%"
	
	rows, err := db.Query(`
		SELECT DISTINCT french_word
		FROM flashcards
		WHERE LOWER(french_word) LIKE $1
		ORDER BY french_word
		LIMIT 10
	`, searchTerm)
	
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var suggestions []string
	for rows.Next() {
		var word string
		if err := rows.Scan(&word); err != nil {
			continue
		}
		suggestions = append(suggestions, word)
	}

	c.JSON(http.StatusOK, AutocompleteResult{
		Suggestions: suggestions,
	})
}

// Fuzzy search using ILIKE and similarity
func fuzzySearch(c *gin.Context) {
	query := c.Query("q")
	if query == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "query parameter 'q' is required"})
		return
	}

	// Create fuzzy pattern
	fuzzyPattern := "%"
	for _, char := range query {
		fuzzyPattern += string(char) + "%"
	}
	fuzzyPattern = strings.ToLower(fuzzyPattern)
	
	rows, err := db.Query(`
		SELECT id, french_word, english_translation, category, difficulty_level, created_at
		FROM flashcards
		WHERE LOWER(french_word) LIKE $1 
		   OR LOWER(english_translation) LIKE $1
		ORDER BY 
			LENGTH(french_word),
			french_word
		LIMIT 20
	`, fuzzyPattern)
	
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var results []Flashcard
	for rows.Next() {
		var card Flashcard
		if err := rows.Scan(&card.ID, &card.FrenchWord, &card.EnglishTranslation, 
			&card.Category, &card.DifficultyLevel, &card.CreatedAt); err != nil {
			continue
		}
		results = append(results, card)
	}

	c.JSON(http.StatusOK, SearchResult{
		Results: results,
		Count:   len(results),
		Query:   query,
	})
}

// Search by category
func searchByCategory(c *gin.Context) {
	category := c.Param("category")
	limit := c.DefaultQuery("limit", "50")
	
	rows, err := db.Query(`
		SELECT id, french_word, english_translation, category, difficulty_level, created_at
		FROM flashcards
		WHERE LOWER(category) = LOWER($1)
		ORDER BY french_word
		LIMIT $2
	`, category, limit)
	
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var results []Flashcard
	for rows.Next() {
		var card Flashcard
		if err := rows.Scan(&card.ID, &card.FrenchWord, &card.EnglishTranslation, 
			&card.Category, &card.DifficultyLevel, &card.CreatedAt); err != nil {
			continue
		}
		results = append(results, card)
	}

	c.JSON(http.StatusOK, SearchResult{
		Results: results,
		Count:   len(results),
		Query:   fmt.Sprintf("category:%s", category),
	})
}

