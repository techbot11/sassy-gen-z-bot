import React, { useState } from 'react'
import { ChatProvider } from './contexts/ChatContext'
import Header from './components/Header'
import ChatContainer from './components/ChatContainer'
import Sidebar from './components/Sidebar'

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen)
  }

  return (
    <ChatProvider>
      <div className="h-screen flex bg-white dark:bg-slate-900 transition-colors duration-200 overflow-hidden">
        {/* Sidebar */}
        <Sidebar isOpen={sidebarOpen} onToggle={toggleSidebar} />
        
        {/* Main Content */}
        <div className="flex-1 flex flex-col lg:ml-0">
          <Header onToggleSidebar={toggleSidebar} />
          <ChatContainer />
        </div>
      </div>
    </ChatProvider>
  )
}

export default App
