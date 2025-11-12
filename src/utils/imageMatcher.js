// Visual matching algorithm with real image analysis
// Analyzes uploaded images and matches based on visual features

// Extract dominant colors from image using canvas
export function extractImageFeatures(imageFile) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        canvas.width = img.width
        canvas.height = img.height
        ctx.drawImage(img, 0, 0)
        
        // Sample pixels from the image
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const pixels = imageData.data
        
        // Analyze colors and brightness
        const colorMap = {}
        let totalBrightness = 0
        let pixelCount = 0
        
        // Sample every 10th pixel for performance
        for (let i = 0; i < pixels.length; i += 40) {
          const r = pixels[i]
          const g = pixels[i + 1]
          const b = pixels[i + 2]
          
          // Calculate brightness
          const brightness = (r + g + b) / 3
          totalBrightness += brightness
          pixelCount++
          
          // Quantize colors to reduce variations
          const quantizedR = Math.floor(r / 32) * 32
          const quantizedG = Math.floor(g / 32) * 32
          const quantizedB = Math.floor(b / 32) * 32
          const colorKey = `${quantizedR},${quantizedG},${quantizedB}`
          
          colorMap[colorKey] = (colorMap[colorKey] || 0) + 1
        }
        
        // Get dominant colors (top 3)
        const sortedColors = Object.entries(colorMap)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([rgb]) => {
            const [r, g, b] = rgb.split(',').map(Number)
            return { r, g, b }
          })
        
        // Calculate average brightness (0-255 scale, normalized to 0-1)
        const avgBrightness = totalBrightness / pixelCount / 255
        
        // Determine dominant color names
        const dominantColorNames = sortedColors.map(color => {
          return getColorName(color.r, color.g, color.b)
        })
        
        // Determine if image is dark or light
        const isDark = avgBrightness < 0.5
        
        // Determine color temperature (warm/cool)
        const avgR = sortedColors.reduce((sum, c) => sum + c.r, 0) / sortedColors.length
        const avgB = sortedColors.reduce((sum, c) => sum + c.b, 0) / sortedColors.length
        const isWarm = avgR > avgB
        
        resolve({
          dominantColors: dominantColorNames,
          rgbColors: sortedColors,
          brightness: avgBrightness,
          isDark,
          isWarm,
          contrast: calculateContrast(pixels)
        })
      }
      img.src = e.target.result
    }
    reader.readAsDataURL(imageFile)
  })
}

// Convert RGB to color name
function getColorName(r, g, b) {
  // Simple color classification
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const diff = max - min
  
  if (diff < 30) {
    // Grayscale
    if (max < 85) return 'black'
    if (max < 170) return 'gray'
    return 'white'
  }
  
  if (r > g && r > b) {
    if (r > 200 && g < 100 && b < 100) return 'red'
    if (r > 150 && g > 100 && b < 100) return 'orange'
    if (r > 150 && g > 150 && b < 100) return 'yellow'
    if (r > 150 && g < 150 && b > 100) return 'pink'
    return 'red'
  }
  
  if (g > r && g > b) {
    if (g > 150 && r < 100 && b < 100) return 'green'
    if (g > 100 && r < 100 && b > 100) return 'teal'
    return 'green'
  }
  
  if (b > r && b > g) {
    if (b > 200 && r < 100 && g < 100) return 'blue'
    if (b > 150 && r < 100 && g < 100) return 'navy'
    if (b > 100 && r > 100 && g < 100) return 'purple'
    return 'blue'
  }
  
  // Brown/tan detection
  if (r > 100 && g > 80 && b < 80 && r > g && g > b) {
    return 'brown'
  }
  
  return 'unknown'
}

// Calculate image contrast
function calculateContrast(pixels) {
  let sum = 0
  let count = 0
  const brightnesses = []
  
  for (let i = 0; i < pixels.length; i += 40) {
    const brightness = (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3
    brightnesses.push(brightness)
    sum += brightness
    count++
  }
  
  const avg = sum / count
  let variance = 0
  brightnesses.forEach(b => {
    variance += Math.pow(b - avg, 2)
  })
  variance /= count
  
  return Math.sqrt(variance) / 255 // Normalize to 0-1
}

// Color similarity function
function colorSimilarity(color1, color2) {
  // Normalize color names
  const normalizeColor = (color) => {
    const lower = color.toLowerCase().trim()
    // Handle variations
    if (lower.includes('navy') || lower.includes('dark blue')) return 'navy'
    if (lower.includes('charcoal') || lower.includes('dark gray')) return 'charcoal'
    if (lower.includes('rose')) return 'rose'
    if (lower.includes('olive')) return 'olive'
    return lower
  }
  
  const norm1 = normalizeColor(color1)
  const norm2 = normalizeColor(color2)
  
  // Exact match
  if (norm1 === norm2) return 1.0
  
  // Similar colors mapping (expanded)
  const colorGroups = {
    'red': ['red', 'pink', 'rose'],
    'blue': ['blue', 'navy'],
    'green': ['green', 'olive', 'teal'],
    'brown': ['brown', 'tan'],
    'black': ['black', 'gray', 'charcoal'],
    'white': ['white', 'gray', 'silver'],
    'yellow': ['yellow', 'gold'],
    'silver': ['silver', 'gray', 'white'],
    'pink': ['pink', 'rose', 'red'],
    'gray': ['gray', 'charcoal', 'black', 'silver'],
    'navy': ['navy', 'blue'],
    'tan': ['tan', 'brown'],
    'gold': ['gold', 'yellow'],
    'rose': ['rose', 'pink', 'red']
  }
  
  // Check if colors are in the same group
  for (const [group, colors] of Object.entries(colorGroups)) {
    if (colors.includes(norm1) && colors.includes(norm2)) {
      return 0.8 // Higher similarity for group matches
    }
    // Check if one color is the group name and other is in the group
    if (group === norm1 && colors.includes(norm2)) {
      return 0.8
    }
    if (group === norm2 && colors.includes(norm1)) {
      return 0.8
    }
  }
  
  // Partial string match (e.g., "dark blue" matches "blue")
  if (norm1.includes(norm2) || norm2.includes(norm1)) {
    return 0.5
  }
  
  return 0.1
}

// Find similar products based on actual image analysis
export async function findSimilarProducts(imageFile, products, topN = 6) {
  // Extract features from uploaded image
  const imageFeatures = await extractImageFeatures(imageFile)
  
  // Log extracted features for debugging (can be removed in production)
  console.log('Image Features Extracted:', {
    dominantColors: imageFeatures.dominantColors,
    brightness: Math.round(imageFeatures.brightness * 100) + '%',
    isDark: imageFeatures.isDark,
    isWarm: imageFeatures.isWarm,
    contrast: Math.round(imageFeatures.contrast * 100) + '%'
  })
  
  // Calculate similarity for each product
  const matches = products.map(product => {
    let similarityScore = 0
    let matchFactors = []
    
    // 1. Color matching (40% weight)
    let colorScore = 0
    let colorMatches = 0
    let maxColorSimilarity = 0
    
    imageFeatures.dominantColors.forEach(uploadedColor => {
      product.colors.forEach(productColor => {
        const similarity = colorSimilarity(
          uploadedColor.toLowerCase(),
          productColor.toLowerCase()
        )
        if (similarity > 0.3) { // Lower threshold to catch more matches
          colorMatches++
          colorScore += similarity
          maxColorSimilarity = Math.max(maxColorSimilarity, similarity)
        }
      })
    })
    
    // Calculate color score: use best match and average
    if (colorMatches > 0) {
      const avgSimilarity = colorScore / colorMatches
      // Weighted combination: 60% best match, 40% average
      colorScore = (maxColorSimilarity * 0.6 + avgSimilarity * 0.4) * 40
      matchFactors.push(`Color match: ${colorMatches} colors`)
    } else {
      // Small penalty for no color match, but don't eliminate completely
      colorScore = 5
    }
    
    // 2. Brightness matching (20% weight)
    // Products with similar brightness get higher scores
    const productBrightness = estimateProductBrightness(product.colors)
    const brightnessDiff = Math.abs(imageFeatures.brightness - productBrightness)
    const brightnessScore = (1 - brightnessDiff) * 20
    matchFactors.push(`Brightness: ${Math.round((1 - brightnessDiff) * 100)}%`)
    
    // 3. Style matching (15% weight)
    // If image is dark, prefer formal/elegant products
    // If image is light, prefer casual products
    let styleScore = 0
    if (imageFeatures.isDark && (product.style === 'formal' || product.style === 'elegant')) {
      styleScore = 15
      matchFactors.push('Style: Formal/Elegant match')
    } else if (!imageFeatures.isDark && product.style === 'casual') {
      styleScore = 15
      matchFactors.push('Style: Casual match')
    } else if (product.style === 'classic') {
      styleScore = 10 // Classic works with both
    }
    
    // 4. Pattern matching (15% weight)
    // Simple pattern detection based on contrast
    let patternScore = 0
    if (imageFeatures.contrast < 0.3 && product.pattern === 'solid') {
      patternScore = 15
      matchFactors.push('Pattern: Solid match')
    } else if (imageFeatures.contrast > 0.4 && product.pattern !== 'solid') {
      patternScore = 12
      matchFactors.push('Pattern: Textured match')
    }
    
    // 5. Category bonus (10% weight)
    // Give slight boost to certain categories based on image characteristics
    let categoryScore = 0
    if (imageFeatures.isWarm && (product.category === 'Clothing' || product.category === 'Accessories')) {
      categoryScore = 5
    } else {
      categoryScore = 3 // Base score for all products
    }
    
    // Calculate total similarity score
    similarityScore = colorScore + brightnessScore + styleScore + patternScore + categoryScore
    
    // Ensure score is between 0-100
    similarityScore = Math.min(100, Math.max(0, similarityScore))
    
    return {
      ...product,
      similarityScore: Math.round(similarityScore),
      matchFactors: matchFactors.slice(0, 2) // Store top 2 match factors for debugging
    }
  })
  
  // Sort by similarity score (highest first)
  matches.sort((a, b) => b.similarityScore - a.similarityScore)
  
  // Return top N matches
  return matches.slice(0, topN)
}

// Estimate product brightness based on colors
function estimateProductBrightness(colors) {
  const brightnessMap = {
    'white': 0.95,
    'yellow': 0.85,
    'pink': 0.75,
    'rose': 0.70,
    'gold': 0.65,
    'tan': 0.60,
    'gray': 0.50,
    'green': 0.45,
    'olive': 0.40,
    'blue': 0.35,
    'navy': 0.25,
    'brown': 0.30,
    'black': 0.10,
    'charcoal': 0.20,
    'silver': 0.70,
    'red': 0.50
  }
  
  const avgBrightness = colors.reduce((sum, color) => {
    return sum + (brightnessMap[color.toLowerCase()] || 0.5)
  }, 0) / colors.length
  
  return avgBrightness
}
