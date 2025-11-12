import React from 'react'

function Header({ darkMode, setDarkMode }) {
  return (
    <header>
      <div className="header-content">
        <h1>🔍 Visual Product Matcher</h1>
        <p className="subtitle">Find similar products using AI-powered visual search</p>
      </div>
      <button 
        onClick={() => setDarkMode(!darkMode)}
        className="theme-toggle"
        aria-label="Toggle dark mode"
        title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {darkMode ? '☀️' : '🌙'}
      </button>
    </header>
  )
}

export default Header

