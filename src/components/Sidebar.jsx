import React, { useState } from 'react'
import { useChat } from '../contexts/ChatContext'
import ConfirmDialog from './ConfirmDialog'

const Sidebar = ({ isOpen, onToggle }) => {
  const { sessions, currentSessionId, createNewSession, switchToSession, deleteSession, deleteAllSessions } = useChat()
  const [isCreatingNew, setIsCreatingNew] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [sessionToDelete, setSessionToDelete] = useState(null)

  const handleNewChat = async () => {
    setIsCreatingNew(true)
    try {
      await createNewSession()
    } finally {
      setIsCreatingNew(false)
    }
  }

  const handleChatSelect = async (sessionId) => {
    if (sessionId !== currentSessionId) {
      await switchToSession(sessionId)
      // Close sidebar on mobile after selection
      if (window.innerWidth < 1024) {
        onToggle()
      }
    }
  }

  const getChatName = (session) => {
    // Use first message as chat name, fallback to "New Chat"
    if (session.firstMessage) {
      return session.firstMessage.length > 30 
        ? session.firstMessage.substring(0, 30) + '...'
        : session.firstMessage
    }
    return 'New Chat'
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now - date)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 1) return 'Today'
    if (diffDays === 2) return 'Yesterday'
    if (diffDays <= 7) return `${diffDays - 1} days ago`
    return date.toLocaleDateString()
  }

  const handleDeleteAllSessions = async () => {
    setShowDeleteConfirm(false)
    await deleteAllSessions()
  }

  const handleDeleteSession = async (sessionId) => {
    setSessionToDelete(null)
    await deleteSession(sessionId)
  }

  const handleDeleteClick = (e, sessionId) => {
    e.stopPropagation() // Prevent session selection
    setSessionToDelete(sessionId)
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed top-0 left-0 h-screen w-80 bg-white dark:bg-slate-800 
        border-r border-slate-200 dark:border-slate-700 
        transform transition-transform duration-300 ease-in-out z-50
        flex flex-col overflow-hidden
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:relative lg:translate-x-0 lg:z-auto
      `}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
            Chat History
          </h2>
          <button
            onClick={onToggle}
            className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <svg className="w-5 h-5 text-slate-600 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* New Chat Button */}
        <div className="p-4 flex-shrink-0">
          <button
            onClick={handleNewChat}
            disabled={isCreatingNew}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 
                     bg-primary-500 hover:bg-primary-600 disabled:bg-primary-400
                     text-white rounded-lg transition-colors duration-200
                     disabled:cursor-not-allowed"
          >
            {isCreatingNew ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                New Chat
              </>
            )}
          </button>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto px-4 pb-4 min-h-0">
          {sessions.length === 0 ? (
            <div className="text-center py-8 text-slate-500 dark:text-slate-400">
              <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} 
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-sm">No chat history yet</p>
              <p className="text-xs mt-1">Start a new conversation to see it here</p>
            </div>
          ) : (
            <div className="space-y-2">
              {sessions.map((session) => (
                <div key={session.id} className="relative group">
                  <button
                    onClick={() => handleChatSelect(session.id)}
                    className={`w-full text-left p-3 rounded-lg transition-colors duration-200
                      ${currentSessionId === session.id 
                        ? 'bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800' 
                        : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'
                      }
                    `}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0 pr-8">
                        <h3 className={`font-medium text-sm truncate
                          ${currentSessionId === session.id 
                            ? 'text-primary-700 dark:text-primary-300' 
                            : 'text-slate-800 dark:text-slate-200'
                          }
                        `}>
                          {getChatName(session)}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          {formatDate(session.updated_at || session.created_at)}
                        </p>
                      </div>
                      {currentSessionId === session.id && (
                        <div className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0 mt-2" />
                      )}
                    </div>
                  </button>
                  {/* Delete button */}
                  <button
                    onClick={(e) => handleDeleteClick(e, session.id)}
                    className="absolute top-2 right-2 p-1.5 rounded-md opacity-0 group-hover:opacity-100 
                             hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500 dark:text-red-400 
                             transition-all duration-200 z-10"
                    title="Delete chat"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-700 flex-shrink-0">
          <div className="text-xs text-slate-500 dark:text-slate-400 text-center mb-3">
            {sessions.length} {sessions.length === 1 ? 'conversation' : 'conversations'}
          </div>
          {sessions.length > 0 && (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 
                       text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 
                       border border-red-200 dark:border-red-800 rounded-lg 
                       transition-colors duration-200 text-sm font-medium"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete All Chats
            </button>
          )}
        </div>
      </div>
      
      {/* Delete All Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteAllSessions}
        title="Delete All Chat History"
        message="Are you sure you want to delete all your chat conversations? This action cannot be undone and will permanently remove all messages and chat history."
        confirmText="Delete All"
        cancelText="Cancel"
        isDestructive={true}
      />
      
      {/* Delete Individual Session Confirmation Dialog */}
      <ConfirmDialog
        isOpen={sessionToDelete !== null}
        onClose={() => setSessionToDelete(null)}
        onConfirm={() => handleDeleteSession(sessionToDelete)}
        title="Delete Chat"
        message="Are you sure you want to delete this chat conversation? This action cannot be undone and will permanently remove all messages in this chat."
        confirmText="Delete Chat"
        cancelText="Cancel"
        isDestructive={true}
      />
    </>
  )
}

export default Sidebar