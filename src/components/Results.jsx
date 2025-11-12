import React from 'react'
import ProductCard from './ProductCard.jsx'

function Results({ matches, isLoading }) {
  if (isLoading) {
    return (
      <div className="results-section">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Analyzing image and finding matches...</p>
        </div>
      </div>
    )
  }

  if (!matches || matches.length === 0) {
    return (
      <div className="results-section">
        <div className="no-results">
          <p>No matches found. Try uploading a different image.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="results-section">
      <div className="results-header">
        <h2>Similar Products Found</h2>
        <p className="results-count">{matches.length} matches</p>
      </div>
      <div className="products-grid">
        {matches.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  )
}

export default Results

