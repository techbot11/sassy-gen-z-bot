import { v4 as uuidv4 } from 'uuid'

// Generate unique session ID
export const generateSessionId = () => {
  return `session_${uuidv4()}`
}

// Format timestamp for display
export const formatTimestamp = (timestamp) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diffInHours = (now - date) / (1000 * 60 * 60)
  
  if (diffInHours < 1) {
    const minutes = Math.floor(diffInHours * 60)
    return minutes <= 1 ? 'just now' : `${minutes}m ago`
  } else if (diffInHours < 24) {
    return `${Math.floor(diffInHours)}h ago`
  } else {
    return date.toLocaleDateString()
  }
}

// Debounce function for performance optimization
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Throttle function for API calls
export const throttle = (func, limit) => {
  let inThrottle
  return function() {
    const args = arguments
    const context = this
    if (!inThrottle) {
      func.apply(context, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// Local storage helpers
export const storage = {
  get: (key) => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : null
    } catch (error) {
      console.error('Error reading from localStorage:', error)
      return null
    }
  },
  
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error('Error writing to localStorage:', error)
    }
  },
  
  remove: (key) => {
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.error('Error removing from localStorage:', error)
    }
  }
}

// Theme helpers
export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark'
}

export const getSystemTheme = () => {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? THEMES.DARK : THEMES.LIGHT
}

export const applyTheme = (theme) => {
  if (theme === THEMES.DARK) {
    document.documentElement.classList.add('dark')
    document.body.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
    document.body.classList.remove('dark')
  }
}

// Message validation
export const validateMessage = (message) => {
  if (!message || typeof message !== 'string') {
    return false
  }
  
  const trimmed = message.trim()
  return trimmed.length > 0 && trimmed.length <= 1000
}

// Performance monitoring
export const performanceMonitor = {
  startTimer: (label) => {
    performance.mark(`${label}-start`)
  },
  
  endTimer: (label) => {
    performance.mark(`${label}-end`)
    performance.measure(label, `${label}-start`, `${label}-end`)
    
    const measure = performance.getEntriesByName(label)[0]
    console.log(`${label}: ${measure.duration.toFixed(2)}ms`)
    
    // Clean up
    performance.clearMarks(`${label}-start`)
    performance.clearMarks(`${label}-end`)
    performance.clearMeasures(label)
    
    return measure.duration
  }
}

// Error handling
export const handleError = (error, context = 'Unknown') => {
  console.error(`Error in ${context}:`, error)
  
  // You could integrate with error reporting service here
  // e.g., Sentry, LogRocket, etc.
  
  return {
    message: error.message || 'An unexpected error occurred',
    context,
    timestamp: new Date().toISOString()
  }
}