import React, { useState, useEffect } from 'react';
import { flashcardAPI } from '../services/api';
import './FlashcardList.css';

function FlashcardList() {
  const [flashcards, setFlashcards] = useState([]);
  const [themes, setThemes] = useState([]);
  const [selectedTheme, setSelectedTheme] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [flippedCards, setFlippedCards] = useState(new Set());

  useEffect(() => {
    fetchThemes();
    fetchFlashcards();
  }, []);

  const fetchThemes = async () => {
    try {
      const response = await flashcardAPI.getThemes();
      setThemes(response.data);
    } catch (err) {
      console.error('Error fetching themes:', err);
    }
  };

  const fetchFlashcards = async (category = '') => {
    setLoading(true);
    setError('');
    try {
      const params = category ? { category } : {};
      const response = await flashcardAPI.getAllFlashcards(params);
      setFlashcards(response.data);
      setFlippedCards(new Set());
    } catch (err) {
      setError('Failed to load flashcards. Please try again.');
      console.error('Error fetching flashcards:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleThemeChange = (e) => {
    const theme = e.target.value;
    setSelectedTheme(theme);
    fetchFlashcards(theme);
  };

  const speakFrench = (frenchWord) => {
    // Check if browser supports speech synthesis
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      // Create utterance
      const utterance = new SpeechSynthesisUtterance(frenchWord);
      utterance.lang = 'fr-FR'; // Set language to French
      utterance.rate = 0.85; // Slightly slower for clarity
      utterance.pitch = 1;
      utterance.volume = 1; // Maximum volume
      
      // Wait for voices to load and select a French voice
      const setVoiceAndSpeak = () => {
        const voices = window.speechSynthesis.getVoices();
        
        // Try to find a French voice (prioritize fr-FR, then any fr- voice)
        const frenchVoice = voices.find(voice => voice.lang === 'fr-FR') ||
                           voices.find(voice => voice.lang.startsWith('fr-')) ||
                           voices.find(voice => voice.lang.includes('FR'));
        
        if (frenchVoice) {
          utterance.voice = frenchVoice;
          console.log('Using French voice:', frenchVoice.name);
        } else {
          console.log('No French voice found, using default');
        }
        
        // Add error handling
        utterance.onerror = (event) => {
          console.error('Speech synthesis error:', event);
        };
        
        // Speak the word
        window.speechSynthesis.speak(utterance);
      };
      
      // Chrome requires voices to be loaded first
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        setVoiceAndSpeak();
      } else {
        // Wait for voices to load
        window.speechSynthesis.onvoiceschanged = () => {
          setVoiceAndSpeak();
        };
      }
    }
  };

  const toggleFlip = (id, frenchWord) => {
    const newFlipped = new Set(flippedCards);
    if (newFlipped.has(id)) {
      newFlipped.delete(id);
    } else {
      newFlipped.add(id);
      // Speak the French word when flipping to reveal translation
      speakFrench(frenchWord);
    }
    setFlippedCards(newFlipped);
  };

  const getDifficultyColor = (level) => {
    switch (level) {
      case 'beginner':
        return '#28a745';
      case 'intermediate':
        return '#ffc107';
      case 'advanced':
        return '#dc3545';
      default:
        return '#6c757d';
    }
  };

  if (loading) {
    return <div className="loading">Loading flashcards...</div>;
  }

  return (
    <div className="flashcard-list-container">
      <h1 className="page-title">French Vocabulary Flashcards</h1>
      
      <div className="filters card">
        <label htmlFor="theme-select">
          <strong>Filter by Theme:</strong>
        </label>
        <select 
          id="theme-select"
          value={selectedTheme} 
          onChange={handleThemeChange}
          className="theme-select"
        >
          <option value="">All Themes ({flashcards.length} words)</option>
          {themes.map(themeObj => (
            <option key={themeObj.theme} value={themeObj.theme}>
              {themeObj.theme.charAt(0).toUpperCase() + themeObj.theme.slice(1)} ({themeObj.word_count} words)
            </option>
          ))}
        </select>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="flashcard-grid">
        {flashcards.map(card => (
          <div 
            key={card.id} 
            className={`flashcard ${flippedCards.has(card.id) ? 'flipped' : ''}`}
            onClick={() => toggleFlip(card.id, card.french_word)}
          >
            <div className="flashcard-inner">
              <div className="flashcard-front">
                <div 
                  className="difficulty-badge"
                  style={{ backgroundColor: getDifficultyColor(card.difficulty_level) }}
                >
                  {card.difficulty_level}
                </div>
                <div className="flashcard-content">
                  <h2 className="french-word">{card.french_word}</h2>
                  <p className="category-label">{card.category}</p>
                  <p className="hint">Click to reveal translation 🔊</p>
                </div>
              </div>
              
              <div className="flashcard-back">
                <div className="flashcard-content">
                  <h2 className="english-word">{card.english_translation}</h2>
                  <p className="french-label">{card.french_word}</p>
                  <p className="category-label">{card.category}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {flashcards.length === 0 && !loading && (
        <div className="no-results card">
          <p>No flashcards found for this category.</p>
        </div>
      )}
    </div>
  );
}

export default FlashcardList;


