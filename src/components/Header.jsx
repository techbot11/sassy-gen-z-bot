import React from 'react'
import { Moon, Sun, Plus, Zap, Menu } from 'lucide-react'
import { useChat } from '../contexts/ChatContext'
import { THEMES } from '../utils/helpers'

const Header = ({ onToggleSidebar }) => {
  const { theme, toggleTheme, createNewSession, currentSessionId } = useChat()

  const handleNewChat = async () => {
    await createNewSession()
  }

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            {/* Mobile menu button */}
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors duration-200"
              title="Toggle sidebar"
            >
              <Menu size={20} />
            </button>

            <div className="flex items-center space-x-2">
              <div className="p-2 bg-gradient-to-br from-pink-300 to-blue-300 rounded-lg shadow-lg">
                <img src="/logo.png" alt="GenZ Bot" className="w-8 h-8" />
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r text-black bg-clip-text text-transparent">
                Gen Z Bot
              </h1>
            </div>
            <div className="hidden sm:block px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs font-medium text-slate-600 dark:text-slate-400">
              <span>Session: {currentSessionId?.slice(-8)}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleNewChat}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors duration-200 shadow-sm hover:shadow-md"
              title="Start new chat"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">New Chat</span>
            </button>

            <button
              onClick={toggleTheme}
              className="p-2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors duration-200"
              title={`Switch to ${theme === THEMES.LIGHT ? 'dark' : 'light'} mode`}
            >
              {theme === THEMES.LIGHT ? (
                <Moon size={18} />
              ) : (
                <Sun size={18} />
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header