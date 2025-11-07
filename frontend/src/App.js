import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import FlashcardList from './components/FlashcardList';
import Quiz from './components/Quiz';
import Statistics from './components/Statistics';
import Home from './components/Home';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="nav-container">
            <Link to="/" className="nav-logo">
              🇫🇷 French Flashcards
            </Link>
            <ul className="nav-menu">
              <li className="nav-item">
                <Link to="/" className="nav-link">Home</Link>
              </li>
              <li className="nav-item">
                <Link to="/flashcards" className="nav-link">Flashcards</Link>
              </li>
              <li className="nav-item">
                <Link to="/quiz" className="nav-link">Quiz</Link>
              </li>
              <li className="nav-item">
                <Link to="/stats" className="nav-link">Statistics</Link>
              </li>
            </ul>
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/flashcards" element={<FlashcardList />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/stats" element={<Statistics />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;


