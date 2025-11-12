import React from 'react'

function ProductCard({ product }) {
  return (
    <div className="product-card">
      <div className="product-image-container">
        <img 
          src={product.image} 
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/300x300?text=Product+Image'
          }}
        />
        {product.similarityScore !== undefined && (
          <div className="similarity-badge">
            {product.similarityScore}% Match
          </div>
        )}
      </div>
      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-category">{product.category}</p>
        <div className="product-footer">
          <span className="product-price">${product.price.toFixed(2)}</span>
          <button className="view-details-btn">View Details</button>
        </div>
      </div>
    </div>
  )
}

export default ProductCard

