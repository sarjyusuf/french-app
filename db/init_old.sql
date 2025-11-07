-- Database initialization script for French Flashcard App

-- Flashcards table
CREATE TABLE IF NOT EXISTS flashcards (
    id SERIAL PRIMARY KEY,
    french_word VARCHAR(255) NOT NULL,
    english_translation VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    difficulty_level VARCHAR(20) DEFAULT 'beginner',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Quiz sessions table
CREATE TABLE IF NOT EXISTS quiz_sessions (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(100) DEFAULT 'default_user',
    category VARCHAR(100),
    total_questions INTEGER NOT NULL,
    correct_answers INTEGER DEFAULT 0,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    score DECIMAL(5,2)
);

-- Quiz answers table
CREATE TABLE IF NOT EXISTS quiz_answers (
    id SERIAL PRIMARY KEY,
    session_id INTEGER REFERENCES quiz_sessions(id) ON DELETE CASCADE,
    flashcard_id INTEGER REFERENCES flashcards(id),
    user_answer VARCHAR(255),
    is_correct BOOLEAN,
    answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User progress table
CREATE TABLE IF NOT EXISTS user_progress (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(100) DEFAULT 'default_user',
    flashcard_id INTEGER REFERENCES flashcards(id),
    times_seen INTEGER DEFAULT 0,
    times_correct INTEGER DEFAULT 0,
    last_seen_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    confidence_level DECIMAL(3,2) DEFAULT 0.0,
    UNIQUE(user_id, flashcard_id)
);

-- Insert sample French vocabulary flashcards
INSERT INTO flashcards (french_word, english_translation, category, difficulty_level) VALUES
-- Greetings
('Bonjour', 'Hello', 'greetings', 'beginner'),
('Au revoir', 'Goodbye', 'greetings', 'beginner'),
('Merci', 'Thank you', 'greetings', 'beginner'),
('S''il vous plaît', 'Please', 'greetings', 'beginner'),
('Excusez-moi', 'Excuse me', 'greetings', 'beginner'),

-- Numbers
('Un', 'One', 'numbers', 'beginner'),
('Deux', 'Two', 'numbers', 'beginner'),
('Trois', 'Three', 'numbers', 'beginner'),
('Quatre', 'Four', 'numbers', 'beginner'),
('Cinq', 'Five', 'numbers', 'beginner'),

-- Common words
('Maison', 'House', 'common', 'beginner'),
('Chat', 'Cat', 'common', 'beginner'),
('Chien', 'Dog', 'common', 'beginner'),
('Livre', 'Book', 'common', 'beginner'),
('Eau', 'Water', 'common', 'beginner'),

-- Food
('Pain', 'Bread', 'food', 'beginner'),
('Fromage', 'Cheese', 'food', 'beginner'),
('Vin', 'Wine', 'food', 'beginner'),
('Pomme', 'Apple', 'food', 'beginner'),
('Café', 'Coffee', 'food', 'beginner'),

-- Colors
('Rouge', 'Red', 'colors', 'beginner'),
('Bleu', 'Blue', 'colors', 'beginner'),
('Vert', 'Green', 'colors', 'beginner'),
('Jaune', 'Yellow', 'colors', 'beginner'),
('Noir', 'Black', 'colors', 'beginner'),

-- Verbs (Intermediate)
('Être', 'To be', 'verbs', 'intermediate'),
('Avoir', 'To have', 'verbs', 'intermediate'),
('Faire', 'To do/make', 'verbs', 'intermediate'),
('Aller', 'To go', 'verbs', 'intermediate'),
('Venir', 'To come', 'verbs', 'intermediate'),

-- Advanced vocabulary
('Épanouissement', 'Fulfillment', 'abstract', 'advanced'),
('Néanmoins', 'Nevertheless', 'conjunctions', 'advanced'),
('Quoique', 'Although', 'conjunctions', 'advanced'),

-- More Numbers
('Six', 'Six', 'numbers', 'beginner'),
('Sept', 'Seven', 'numbers', 'beginner'),
('Huit', 'Eight', 'numbers', 'beginner'),
('Neuf', 'Nine', 'numbers', 'beginner'),
('Dix', 'Ten', 'numbers', 'beginner'),
('Vingt', 'Twenty', 'numbers', 'beginner'),
('Cent', 'Hundred', 'numbers', 'beginner'),

-- Days of the week
('Lundi', 'Monday', 'time', 'beginner'),
('Mardi', 'Tuesday', 'time', 'beginner'),
('Mercredi', 'Wednesday', 'time', 'beginner'),
('Jeudi', 'Thursday', 'time', 'beginner'),
('Vendredi', 'Friday', 'time', 'beginner'),
('Samedi', 'Saturday', 'time', 'beginner'),
('Dimanche', 'Sunday', 'time', 'beginner'),

-- Months
('Janvier', 'January', 'time', 'beginner'),
('Février', 'February', 'time', 'beginner'),
('Mars', 'March', 'time', 'beginner'),
('Avril', 'April', 'time', 'beginner'),
('Mai', 'May', 'time', 'beginner'),
('Juin', 'June', 'time', 'beginner'),

-- More Food
('Viande', 'Meat', 'food', 'beginner'),
('Poisson', 'Fish', 'food', 'beginner'),
('Lait', 'Milk', 'food', 'beginner'),
('Beurre', 'Butter', 'food', 'beginner'),
('Oeuf', 'Egg', 'food', 'beginner'),
('Poulet', 'Chicken', 'food', 'beginner'),
('Légume', 'Vegetable', 'food', 'beginner'),
('Fruit', 'Fruit', 'food', 'beginner'),
('Gâteau', 'Cake', 'food', 'beginner'),
('Chocolat', 'Chocolate', 'food', 'beginner'),

-- Family
('Mère', 'Mother', 'family', 'beginner'),
('Père', 'Father', 'family', 'beginner'),
('Frère', 'Brother', 'family', 'beginner'),
('Soeur', 'Sister', 'family', 'beginner'),
('Enfant', 'Child', 'family', 'beginner'),
('Fils', 'Son', 'family', 'beginner'),
('Fille', 'Daughter', 'family', 'beginner'),
('Mari', 'Husband', 'family', 'beginner'),
('Femme', 'Wife', 'family', 'beginner'),

-- Body Parts
('Tête', 'Head', 'body', 'beginner'),
('Main', 'Hand', 'body', 'beginner'),
('Pied', 'Foot', 'body', 'beginner'),
('Oeil', 'Eye', 'body', 'beginner'),
('Bouche', 'Mouth', 'body', 'beginner'),
('Coeur', 'Heart', 'body', 'beginner'),

-- More Colors
('Blanc', 'White', 'colors', 'beginner'),
('Gris', 'Gray', 'colors', 'beginner'),
('Rose', 'Pink', 'colors', 'beginner'),
('Orange', 'Orange', 'colors', 'beginner'),

-- Common Adjectives
('Grand', 'Big/Tall', 'adjectives', 'beginner'),
('Petit', 'Small', 'adjectives', 'beginner'),
('Bon', 'Good', 'adjectives', 'beginner'),
('Mauvais', 'Bad', 'adjectives', 'beginner'),
('Beau', 'Beautiful', 'adjectives', 'beginner'),
('Jeune', 'Young', 'adjectives', 'beginner'),
('Vieux', 'Old', 'adjectives', 'beginner'),
('Nouveau', 'New', 'adjectives', 'beginner'),
('Heureux', 'Happy', 'adjectives', 'beginner'),
('Triste', 'Sad', 'adjectives', 'beginner'),

-- More Common Verbs
('Manger', 'To eat', 'verbs', 'beginner'),
('Boire', 'To drink', 'verbs', 'beginner'),
('Parler', 'To speak', 'verbs', 'beginner'),
('Écouter', 'To listen', 'verbs', 'beginner'),
('Regarder', 'To watch', 'verbs', 'beginner'),
('Lire', 'To read', 'verbs', 'beginner'),
('Écrire', 'To write', 'verbs', 'beginner'),
('Dormir', 'To sleep', 'verbs', 'beginner'),
('Marcher', 'To walk', 'verbs', 'beginner'),
('Courir', 'To run', 'verbs', 'beginner'),

-- Office/Work Vocabulary (for Bertrand!)
('Bureau', 'Office', 'work', 'intermediate'),
('Collègue', 'Colleague', 'work', 'intermediate'),
('Réunion', 'Meeting', 'work', 'intermediate'),
('Patron', 'Boss', 'work', 'intermediate'),
('Ordinateur', 'Computer', 'work', 'intermediate'),
('Travail', 'Work', 'work', 'intermediate'),
('Projet', 'Project', 'work', 'intermediate'),
('Équipe', 'Team', 'work', 'intermediate'),
('Salaire', 'Salary', 'work', 'intermediate'),
('Vacances', 'Vacation', 'work', 'intermediate'),

-- Clothing
('Chemise', 'Shirt', 'clothing', 'beginner'),
('Pantalon', 'Pants', 'clothing', 'beginner'),
('Robe', 'Dress', 'clothing', 'beginner'),
('Chaussure', 'Shoe', 'clothing', 'beginner'),
('Chapeau', 'Hat', 'clothing', 'beginner'),
('Manteau', 'Coat', 'clothing', 'beginner'),

-- Weather
('Soleil', 'Sun', 'weather', 'beginner'),
('Pluie', 'Rain', 'weather', 'beginner'),
('Neige', 'Snow', 'weather', 'beginner'),
('Vent', 'Wind', 'weather', 'beginner'),
('Nuage', 'Cloud', 'weather', 'beginner'),

-- Common Places
('Ville', 'City', 'places', 'beginner'),
('Rue', 'Street', 'places', 'beginner'),
('École', 'School', 'places', 'beginner'),
('Hôpital', 'Hospital', 'places', 'beginner'),
('Restaurant', 'Restaurant', 'places', 'beginner'),
('Magasin', 'Store', 'places', 'beginner'),
('Banque', 'Bank', 'places', 'beginner'),

-- Useful Phrases & Words
('Oui', 'Yes', 'common', 'beginner'),
('Non', 'No', 'common', 'beginner'),
('Peut-être', 'Maybe', 'common', 'beginner'),
('Toujours', 'Always', 'common', 'beginner'),
('Jamais', 'Never', 'common', 'beginner'),
('Maintenant', 'Now', 'common', 'beginner'),
('Demain', 'Tomorrow', 'common', 'beginner'),
('Hier', 'Yesterday', 'common', 'beginner'),
('Aujourd''hui', 'Today', 'common', 'beginner'),

-- Intermediate Vocabulary
('Comprendre', 'To understand', 'verbs', 'intermediate'),
('Savoir', 'To know', 'verbs', 'intermediate'),
('Penser', 'To think', 'verbs', 'intermediate'),
('Vouloir', 'To want', 'verbs', 'intermediate'),
('Pouvoir', 'To be able to', 'verbs', 'intermediate'),
('Devoir', 'Must/To have to', 'verbs', 'intermediate'),
('Aimer', 'To love/like', 'verbs', 'intermediate'),
('Détester', 'To hate', 'verbs', 'intermediate'),

-- More Useful Expressions
('Beaucoup', 'A lot/Much', 'adverbs', 'intermediate'),
('Peu', 'Little/Few', 'adverbs', 'intermediate'),
('Très', 'Very', 'adverbs', 'beginner'),
('Trop', 'Too much', 'adverbs', 'intermediate'),
('Assez', 'Enough', 'adverbs', 'intermediate'),
('Ici', 'Here', 'adverbs', 'beginner'),
('Là', 'There', 'adverbs', 'beginner'),

-- Advanced/Fun Words
('Méchant', 'Mean/Nasty', 'adjectives', 'intermediate'),
('Gentil', 'Kind/Nice', 'adjectives', 'beginner'),
('Bizarre', 'Strange', 'adjectives', 'intermediate'),
('Intéressant', 'Interesting', 'adjectives', 'intermediate'),
('Ennuyeux', 'Boring', 'adjectives', 'intermediate'),
('Difficile', 'Difficult', 'adjectives', 'beginner'),
('Facile', 'Easy', 'adjectives', 'beginner');

-- Create indexes for better performance
CREATE INDEX idx_flashcards_category ON flashcards(category);
CREATE INDEX idx_flashcards_difficulty ON flashcards(difficulty_level);
CREATE INDEX idx_quiz_sessions_user ON quiz_sessions(user_id);
CREATE INDEX idx_user_progress_user ON user_progress(user_id);
CREATE INDEX idx_user_progress_flashcard ON user_progress(flashcard_id);

