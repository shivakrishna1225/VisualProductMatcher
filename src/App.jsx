import React from 'react'
import Header from './components/Header.jsx'
import ImageUpload from './components/ImageUpload.jsx'
import Results from './components/Results.jsx'
import { products } from './data/products.js'
import { findSimilarProducts } from './utils/imageMatcher.js'

function App() {
  const [darkMode, setDarkMode] = React.useState(
    localStorage.getItem('darkMode') === 'true'
  )
  const [uploadedImage, setUploadedImage] = React.useState(null)
  const [matches, setMatches] = React.useState([])
  const [isLoading, setIsLoading] = React.useState(false)

  // Apply dark mode to body
  React.useEffect(() => {
    document.body.className = darkMode ? 'dark-mode' : ''
    localStorage.setItem('darkMode', darkMode)
  }, [darkMode])

  async function handleImageUpload(file) {
    // Create preview URL
    const imageUrl = URL.createObjectURL(file)
    setUploadedImage(imageUrl)
    setMatches([])
    
    // Start image processing
    setIsLoading(true)
    
    try {
      // Find similar products based on actual image analysis
      const similarProducts = await findSimilarProducts(file, products, 6)
      setMatches(similarProducts)
    } catch (error) {
      console.error('Error processing image:', error)
      alert('Error processing image. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  function handleClearImage() {
    setUploadedImage(null)
    setMatches([])
    setIsLoading(false)
  }

  return (
    <div className="app">
      <Header darkMode={darkMode} setDarkMode={setDarkMode} />
      <main className="main-content">
        <ImageUpload 
          onImageUpload={handleImageUpload}
          uploadedImage={uploadedImage}
        />
        
        {uploadedImage && (
          <div className="uploaded-image-section">
            <div className="uploaded-image-container">
              <img src={uploadedImage} alt="Uploaded product" />
              <button 
                className="clear-image-btn"
                onClick={handleClearImage}
                title="Clear image and start over"
              >
                ✕ Clear
              </button>
            </div>
          </div>
        )}

        <Results matches={matches} isLoading={isLoading} />
      </main>
    </div>
  )
}

export default App

