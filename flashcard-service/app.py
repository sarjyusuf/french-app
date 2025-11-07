"""
Flashcard Service - Python/Flask
Manages CRUD operations for French vocabulary flashcards
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
import psycopg2
from psycopg2.extras import RealDictCursor
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://frenchuser:frenchpass@localhost:5432/french_cards")


def get_db_connection():
    """Create database connection"""
    conn = psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)
    return conn


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "service": "flashcard-service"}), 200


@app.route('/api/flashcards', methods=['GET'])
def get_flashcards():
    """Get all flashcards with optional filtering"""
    category = request.args.get('category')
    difficulty = request.args.get('difficulty')
    limit = request.args.get('limit', type=int)
    
    conn = get_db_connection()
    cur = conn.cursor()
    
    query = "SELECT * FROM flashcards WHERE 1=1"
    params = []
    
    if category:
        query += " AND category = %s"
        params.append(category)
    
    if difficulty:
        query += " AND difficulty_level = %s"
        params.append(difficulty)
    
    query += " ORDER BY id"
    
    if limit:
        query += " LIMIT %s"
        params.append(limit)
    
    cur.execute(query, params)
    flashcards = cur.fetchall()
    
    cur.close()
    conn.close()
    
    return jsonify([dict(card) for card in flashcards]), 200


@app.route('/api/themes', methods=['GET'])
def get_themes():
    """Get all available themes/categories with word counts"""
    conn = get_db_connection()
    cur = conn.cursor()
    
    cur.execute("""
        SELECT category, COUNT(*) as word_count 
        FROM flashcards 
        GROUP BY category 
        ORDER BY category
    """)
    themes = cur.fetchall()
    
    cur.close()
    conn.close()
    
    return jsonify([{
        "theme": theme['category'],
        "word_count": theme['word_count']
    } for theme in themes]), 200


@app.route('/api/flashcards/<int:flashcard_id>', methods=['GET'])
def get_flashcard(flashcard_id):
    """Get a specific flashcard by ID"""
    conn = get_db_connection()
    cur = conn.cursor()
    
    cur.execute("SELECT * FROM flashcards WHERE id = %s", (flashcard_id,))
    flashcard = cur.fetchone()
    
    cur.close()
    conn.close()
    
    if flashcard:
        return jsonify(dict(flashcard)), 200
    else:
        return jsonify({"error": "Flashcard not found"}), 404


@app.route('/api/flashcards', methods=['POST'])
def create_flashcard():
    """Create a new flashcard"""
    data = request.get_json()
    
    if not data or 'french_word' not in data or 'english_translation' not in data:
        return jsonify({"error": "french_word and english_translation are required"}), 400
    
    conn = get_db_connection()
    cur = conn.cursor()
    
    cur.execute(
        """
        INSERT INTO flashcards (french_word, english_translation, category, difficulty_level)
        VALUES (%s, %s, %s, %s)
        RETURNING id, french_word, english_translation, category, difficulty_level, created_at
        """,
        (
            data['french_word'],
            data['english_translation'],
            data.get('category', 'common'),
            data.get('difficulty_level', 'beginner')
        )
    )
    
    new_flashcard = cur.fetchone()
    conn.commit()
    
    cur.close()
    conn.close()
    
    return jsonify(dict(new_flashcard)), 201


@app.route('/api/flashcards/<int:flashcard_id>', methods=['PUT'])
def update_flashcard(flashcard_id):
    """Update an existing flashcard"""
    data = request.get_json()
    
    conn = get_db_connection()
    cur = conn.cursor()
    
    # Build dynamic update query
    update_fields = []
    params = []
    
    if 'french_word' in data:
        update_fields.append("french_word = %s")
        params.append(data['french_word'])
    
    if 'english_translation' in data:
        update_fields.append("english_translation = %s")
        params.append(data['english_translation'])
    
    if 'category' in data:
        update_fields.append("category = %s")
        params.append(data['category'])
    
    if 'difficulty_level' in data:
        update_fields.append("difficulty_level = %s")
        params.append(data['difficulty_level'])
    
    update_fields.append("updated_at = %s")
    params.append(datetime.now())
    
    params.append(flashcard_id)
    
    query = f"UPDATE flashcards SET {', '.join(update_fields)} WHERE id = %s RETURNING *"
    
    cur.execute(query, params)
    updated_flashcard = cur.fetchone()
    conn.commit()
    
    cur.close()
    conn.close()
    
    if updated_flashcard:
        return jsonify(dict(updated_flashcard)), 200
    else:
        return jsonify({"error": "Flashcard not found"}), 404


@app.route('/api/flashcards/<int:flashcard_id>', methods=['DELETE'])
def delete_flashcard(flashcard_id):
    """Delete a flashcard"""
    conn = get_db_connection()
    cur = conn.cursor()
    
    cur.execute("DELETE FROM flashcards WHERE id = %s RETURNING id", (flashcard_id,))
    deleted = cur.fetchone()
    conn.commit()
    
    cur.close()
    conn.close()
    
    if deleted:
        return jsonify({"message": "Flashcard deleted successfully"}), 200
    else:
        return jsonify({"error": "Flashcard not found"}), 404


@app.route('/api/categories', methods=['GET'])
def get_categories():
    """Get all unique categories"""
    conn = get_db_connection()
    cur = conn.cursor()
    
    cur.execute("SELECT DISTINCT category FROM flashcards ORDER BY category")
    categories = [row['category'] for row in cur.fetchall()]
    
    cur.close()
    conn.close()
    
    return jsonify(categories), 200


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8001, debug=True)

