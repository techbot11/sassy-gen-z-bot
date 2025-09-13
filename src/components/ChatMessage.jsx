import React from 'react'
import { formatTimestamp } from '../utils/helpers'

const ChatMessage = ({ message, isTyping = false }) => {
  const { content, is_user, created_at } = message

  return (
    <div className={`flex ${is_user ? 'justify-end' : 'justify-start'} animate-fade-in`}>
      <div className={`flex max-w-xs sm:max-w-md lg:max-w-lg xl:max-w-xl space-x-3 ${is_user ? 'flex-row-reverse space-x-reverse' : ''}`}>
        {/* Avatar */}
        <div className="flex-shrink-0">
          {is_user ? (
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-xs font-medium shadow-md">
              You
            </div>
          ) : (
            <div className="w-8 h-8 bg-gradient-to-br from-pink-300 to-blue-300 rounded-full flex items-center justify-center text-lg shadow-md">
              <img src="/logo.png" alt="GenZ Bot" className="w-5 h-5" />
            </div>
          )}
        </div>

        {/* Message Content */}
        <div className="flex-1 min-w-0">
          {/* Message Header */}
          <div className={`flex items-center space-x-2 mb-1 ${is_user ? 'justify-end' : 'justify-start'}`}>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {is_user ? 'You' : 'Gen Z Bot'}
            </span>
            {created_at && (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {formatTimestamp(created_at)}
              </span>
            )}
          </div>

          {/* Message Bubble */}
          <div className={`relative px-4 py-3 rounded-2xl shadow-sm ${is_user
            ? 'bg-blue-600 text-white rounded-br-md'
            : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-bl-md'
            }`}>
            {isTyping ? (
              <div className="flex space-x-1 py-1">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            ) : (
              <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{content}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChatMessage