import React, { useEffect, useRef } from 'react'
import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'
import { useChat } from '../contexts/ChatContext'
import { Loader2, MessageCircle } from 'lucide-react'

const ChatContainer = () => {
  const { messages, isLoading, isTyping, error } = useChat()
  const messagesEndRef = useRef(null)
  const containerRef = useRef(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom()
  }, [messages, isTyping])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end'
    })
  }

  // Show loading state for initial load
  if (isLoading && messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="text-center space-y-4">
          <Loader2 className="animate-spin text-blue-600 mx-auto" size={32} />
          <p className="text-slate-600 dark:text-slate-400">Loading your chat...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col bg-slate-50 dark:bg-slate-900 h-full overflow-hidden" ref={containerRef}>
      {/* Chat Header */}
      {/* <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 py-6 flex-shrink-0">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-300 to-pink-300 rounded-full flex items-center justify-center text-2xl shadow-lg">
              <img src="/logo.png" alt="GenZ Bot" className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Gen Z Bot</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 flex items-center space-x-2">
                {isTyping ? (
                  <span className="flex items-center space-x-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                    <span>Typing...</span>
                  </span>
                ) : (
                  'Ready to roast with love 💅'
                )}
              </p>
            </div>
          </div>
        </div>
      </div> */}

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {messages.length === 0 ? (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center max-w-md space-y-6">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto shadow-lg">
                <MessageCircle size={32} className="text-white" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Start a conversation!</h3>
                <p className="text-slate-600 dark:text-slate-400">Say hi to your new Gen Z bestie. Warning: sass levels are off the charts! 💯</p>
              </div>
              <div className="flex flex-wrap gap-2 justify-center">
                <button
                  className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors duration-200 shadow-sm"
                  onClick={() => document.querySelector('.message-input')?.focus()}
                >
                  "Hey bestie! 👋"
                </button>
                <button
                  className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors duration-200 shadow-sm"
                  onClick={() => document.querySelector('.message-input')?.focus()}
                >
                  "Roast me gently 🔥"
                </button>
                <button
                  className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors duration-200 shadow-sm"
                  onClick={() => document.querySelector('.message-input')?.focus()}
                >
                  "What's the tea? ☕"
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
            {messages.map((message, index) => (
              <ChatMessage
                key={message.id || index}
                message={message}
                isTyping={isTyping && index === messages.length - 1 && !message.is_user}
              />
            ))}

            {/* Typing indicator for new messages */}
            {isTyping && messages.length > 0 && messages[messages.length - 1]?.is_user && (
              <ChatMessage
                message={{
                  content: '',
                  is_user: false,
                  created_at: new Date().toISOString()
                }}
                isTyping={true}
              />
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <ChatInput />
    </div>
  )
}

export default ChatContainer