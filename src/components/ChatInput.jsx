import React, { useState, useRef, useEffect } from 'react'
import { Send, Loader2 } from 'lucide-react'
import { validateMessage } from '../utils/helpers'
import { useChat } from '../contexts/ChatContext'

const ChatInput = () => {
  const [message, setMessage] = useState('')
  const [isComposing, setIsComposing] = useState(false)
  const textareaRef = useRef(null)
  const { sendMessageWithStreaming, isLoading, isTyping, error } = useChat()

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px'
    }
  }, [message])

  // Focus input on mount
  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateMessage(message) || isLoading || isTyping) {
      return
    }

    const messageToSend = message.trim()
    setMessage('')
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }

    await sendMessageWithStreaming(messageToSend)
  }

  const handleKeyDown = (e) => {
    // Send on Enter (but not Shift+Enter)
    if (e.key === 'Enter' && !e.shiftKey && !isComposing) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const handleCompositionStart = () => {
    setIsComposing(true)
  }

  const handleCompositionEnd = () => {
    setIsComposing(false)
  }

  const isDisabled = isLoading || isTyping || !validateMessage(message)

  return (
    <div className="bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 px-4 py-4 flex-shrink-0">
      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <span className="text-sm text-red-700 dark:text-red-400">{error}</span>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
        <div className="relative flex items-end space-x-3">
          {/* Textarea */}
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              onCompositionStart={handleCompositionStart}
              onCompositionEnd={handleCompositionEnd}
              placeholder="Type your message... (no cap, this bot has attitude 💯)"
              className="w-full px-4 py-3 pr-12 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              rows={1}
              maxLength={1000}
              disabled={isLoading || isTyping}
            />
          </div>
          
          {/* Send Button */}
          <button
            type="submit"
            disabled={isDisabled}
            className={`flex-shrink-0 p-3 rounded-xl transition-all duration-200 ${
              isDisabled
                ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95'
            }`}
            aria-label="Send message"
          >
            {isLoading || isTyping ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <Send size={20} />
            )}
          </button>
        </div>
        
        {/* Footer */}
        <div className="flex items-center justify-between mt-3 px-1">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Press Enter to send, Shift+Enter for new line
          </span>
          <span className={`text-xs font-medium ${
            message.length > 900 
              ? 'text-red-500 dark:text-red-400' 
              : message.length > 700 
                ? 'text-yellow-500 dark:text-yellow-400' 
                : 'text-slate-500 dark:text-slate-400'
          }`}>
            {message.length}/1000
          </span>
        </div>
      </form>
    </div>
  )
}

export default ChatInput