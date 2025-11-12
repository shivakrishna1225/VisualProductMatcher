import React from 'react'

function ImageUpload({ onImageUpload, uploadedImage }) {
  const fileInputRef = React.useRef(null)

  function handleFileChange(event) {
    const file = event.target.files[0]
    if (file && file.type.startsWith('image/')) {
      onImageUpload(file)
    } else {
      alert('Please select a valid image file')
    }
  }

  function handleDrop(event) {
    event.preventDefault()
    const file = event.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) {
      onImageUpload(file)
    }
  }

  function handleDragOver(event) {
    event.preventDefault()
  }

  return (
    <div className="upload-section">
      <div 
        className="upload-area"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={() => fileInputRef.current?.click()}
      >
        {uploadedImage ? (
          <div className="uploaded-preview">
            <img src={uploadedImage} alt="Uploaded product" />
            <button 
              className="change-image-btn"
              onClick={(e) => {
                e.stopPropagation()
                fileInputRef.current?.click()
              }}
            >
              Change Image
            </button>
          </div>
        ) : (
          <div className="upload-placeholder">
            <div className="upload-icon">📸</div>
            <p className="upload-text">Click or drag an image here</p>
            <p className="upload-hint">Upload a product image to find similar items</p>
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>
    </div>
  )
}

export default ImageUpload

