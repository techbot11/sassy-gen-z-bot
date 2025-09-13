import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { generateSessionId, storage, THEMES, getSystemTheme, applyTheme } from '../utils/helpers'
import { sessionService, messageService } from '../services/supabase'
import { openRouterService } from '../services/openrouter'

// Initial state
const initialState = {
  currentSessionId: null,
  messages: [],
  sessions: [],
  isLoading: false,
  isTyping: false,
  theme: getSystemTheme(),
  error: null
}

// Action types
const ACTIONS = {
  SET_SESSION: 'SET_SESSION',
  ADD_MESSAGE: 'ADD_MESSAGE',
  SET_MESSAGES: 'SET_MESSAGES',
  SET_LOADING: 'SET_LOADING',
  SET_TYPING: 'SET_TYPING',
  SET_THEME: 'SET_THEME',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  ADD_SESSION: 'ADD_SESSION',
  SET_SESSIONS: 'SET_SESSIONS',
  UPDATE_STREAMING_MESSAGE: 'UPDATE_STREAMING_MESSAGE',
  DELETE_SESSION: 'DELETE_SESSION',
  CLEAR_ALL_SESSIONS: 'CLEAR_ALL_SESSIONS'
}

// Reducer
const chatReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.SET_SESSION:
      return {
        ...state,
        currentSessionId: action.payload,
        messages: [],
        error: null
      }
    
    case ACTIONS.ADD_MESSAGE:
      return {
        ...state,
        messages: [...state.messages, action.payload]
      }
    
    case ACTIONS.SET_MESSAGES:
      return {
        ...state,
        messages: action.payload
      }
    
    case ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload
      }
    
    case ACTIONS.SET_TYPING:
      return {
        ...state,
        isTyping: action.payload
      }
    
    case ACTIONS.SET_THEME:
      return {
        ...state,
        theme: action.payload
      }
    
    case ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false,
        isTyping: false
      }
    
    case ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null
      }
    
    case ACTIONS.ADD_SESSION:
      return {
        ...state,
        sessions: [action.payload, ...state.sessions]
      }
    
    case ACTIONS.SET_SESSIONS:
      return {
        ...state,
        sessions: action.payload
      }
    
    case ACTIONS.UPDATE_STREAMING_MESSAGE:
      return {
        ...state,
        messages: state.messages.map((msg, index) => 
          index === state.messages.length - 1 && !msg.is_user
            ? { ...msg, content: action.payload }
            : msg
        )
      }
    
    case ACTIONS.DELETE_SESSION:
      const filteredSessions = state.sessions.filter(session => session.id !== action.payload)
      return {
        ...state,
        sessions: filteredSessions,
        // If we're deleting the current session, clear it and messages
        currentSessionId: state.currentSessionId === action.payload ? null : state.currentSessionId,
        messages: state.currentSessionId === action.payload ? [] : state.messages
      }
    
    case ACTIONS.CLEAR_ALL_SESSIONS:
      return {
        ...state,
        currentSessionId: null,
        messages: [],
        sessions: []
      }
    
    default:
      return state
  }
}

// Create context
const ChatContext = createContext()

// Provider component
export const ChatProvider = ({ children }) => {
  const [state, dispatch] = useReducer(chatReducer, initialState)

  // Initialize session on mount
  useEffect(() => {
    initializeSession()
    initializeTheme()
    loadAllSessions()
  }, [])

  // Load messages when session changes
  useEffect(() => {
    if (state.currentSessionId) {
      loadMessages(state.currentSessionId)
    }
  }, [state.currentSessionId])

  const initializeSession = async () => {
    try {
      // Check for existing session in localStorage
      let sessionId = storage.get('currentSessionId')
      
      if (!sessionId) {
        sessionId = generateSessionId()
        storage.set('currentSessionId', sessionId)
      }
      
      // Ensure session exists in database
      let session = await sessionService.getSession(sessionId)
      if (!session) {
        session = await sessionService.createSession(sessionId)
      }
      
      dispatch({ type: ACTIONS.SET_SESSION, payload: sessionId })
    } catch (error) {
      console.error('Failed to initialize session:', error)
      dispatch({ type: ACTIONS.SET_ERROR, payload: 'Failed to initialize chat session' })
    }
  }

  const initializeTheme = () => {
    const savedTheme = storage.get('theme') || getSystemTheme()
    dispatch({ type: ACTIONS.SET_THEME, payload: savedTheme })
    applyTheme(savedTheme)
  }

  const loadMessages = async (sessionId) => {
    try {
      dispatch({ type: ACTIONS.SET_LOADING, payload: true })
      const messages = await messageService.getMessages(sessionId)
      dispatch({ type: ACTIONS.SET_MESSAGES, payload: messages })
    } catch (error) {
      console.error('Failed to load messages:', error)
      dispatch({ type: ACTIONS.SET_ERROR, payload: 'Failed to load chat history' })
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING, payload: false })
    }
  }

  const sendMessage = async (messageContent) => {
    if (!state.currentSessionId || !messageContent.trim()) return

    try {
      dispatch({ type: ACTIONS.CLEAR_ERROR })
      
      // Add user message
      const userMessage = {
        content: messageContent.trim(),
        is_user: true,
        created_at: new Date().toISOString()
      }
      
      dispatch({ type: ACTIONS.ADD_MESSAGE, payload: userMessage })
      
      // Save user message to database
      await messageService.saveMessage(state.currentSessionId, messageContent.trim(), true)
      
      // Show typing indicator
      dispatch({ type: ACTIONS.SET_TYPING, payload: true })
      
      // Generate AI response
      const aiResponse = await openRouterService.generateResponse(
        messageContent.trim(),
        state.messages
      )
      
      // Add AI message
      const aiMessage = {
        content: aiResponse,
        is_user: false,
        created_at: new Date().toISOString()
      }
      
      dispatch({ type: ACTIONS.ADD_MESSAGE, payload: aiMessage })
      
      // Save AI message to database
      await messageService.saveMessage(state.currentSessionId, aiResponse, false)
      
      // Update session timestamp
      await sessionService.updateSession(state.currentSessionId)
      
      // Refresh sessions to update first message if this is the first user message
      loadAllSessions()
      
    } catch (error) {
      console.error('Failed to send message:', error)
      dispatch({ type: ACTIONS.SET_ERROR, payload: 'Failed to send message. Please try again.' })
    } finally {
      dispatch({ type: ACTIONS.SET_TYPING, payload: false })
    }
  }

  const sendMessageWithStreaming = async (messageContent) => {
    if (!state.currentSessionId || !messageContent.trim()) return

    try {
      dispatch({ type: ACTIONS.CLEAR_ERROR })
      
      // Add user message
      const userMessage = {
        content: messageContent.trim(),
        is_user: true,
        created_at: new Date().toISOString()
      }
      
      dispatch({ type: ACTIONS.ADD_MESSAGE, payload: userMessage })
      
      // Save user message to database
      await messageService.saveMessage(state.currentSessionId, messageContent.trim(), true)
      
      // Add empty AI message for streaming
      const aiMessage = {
        content: '',
        is_user: false,
        created_at: new Date().toISOString()
      }
      
      dispatch({ type: ACTIONS.ADD_MESSAGE, payload: aiMessage })
      dispatch({ type: ACTIONS.SET_TYPING, payload: true })
      
      // Stream AI response
      let fullResponse = ''
      await openRouterService.generateStreamResponse(
        messageContent.trim(),
        state.messages,
        (chunk) => {
          fullResponse += chunk
          dispatch({ type: ACTIONS.UPDATE_STREAMING_MESSAGE, payload: fullResponse })
        }
      )
      
      // Save final AI message to database
      await messageService.saveMessage(state.currentSessionId, fullResponse, false)
      
      // Update session timestamp
      await sessionService.updateSession(state.currentSessionId)
      
    } catch (error) {
      console.error('Failed to send streaming message:', error)
      dispatch({ type: ACTIONS.SET_ERROR, payload: 'Failed to send message. Please try again.' })
    } finally {
      dispatch({ type: ACTIONS.SET_TYPING, payload: false })
    }
  }

  const loadAllSessions = async () => {
    try {
      const sessions = await sessionService.getAllSessions()
      // Add first message to each session for naming
      const sessionsWithFirstMessage = await Promise.all(
        sessions.map(async (session) => {
          const messages = await messageService.getMessages(session.id)
          const firstUserMessage = messages.find(msg => msg.is_user)
          return {
            ...session,
            firstMessage: firstUserMessage?.content || null
          }
        })
      )
      dispatch({ type: ACTIONS.SET_SESSIONS, payload: sessionsWithFirstMessage })
    } catch (error) {
      console.error('Failed to load sessions:', error)
    }
  }

  const switchToSession = async (sessionId) => {
    try {
      storage.set('currentSessionId', sessionId)
      dispatch({ type: ACTIONS.SET_SESSION, payload: sessionId })
    } catch (error) {
      console.error('Failed to switch session:', error)
      dispatch({ type: ACTIONS.SET_ERROR, payload: 'Failed to switch chat session' })
    }
  }

  const createNewSession = async () => {
    try {
      const newSessionId = generateSessionId()
      const newSession = await sessionService.createSession(newSessionId)
      
      // Add to sessions list
      dispatch({ type: ACTIONS.ADD_SESSION, payload: { ...newSession, firstMessage: null } })
      
      storage.set('currentSessionId', newSessionId)
      dispatch({ type: ACTIONS.SET_SESSION, payload: newSessionId })
      
      return newSessionId
    } catch (error) {
      console.error('Failed to create new session:', error)
      dispatch({ type: ACTIONS.SET_ERROR, payload: 'Failed to create new chat session' })
    }
  }

  const toggleTheme = () => {
    const newTheme = state.theme === THEMES.LIGHT ? THEMES.DARK : THEMES.LIGHT
    dispatch({ type: ACTIONS.SET_THEME, payload: newTheme })
    storage.set('theme', newTheme)
    applyTheme(newTheme)
  }

  const clearError = () => {
    dispatch({ type: ACTIONS.CLEAR_ERROR })
  }

  const deleteSession = async (sessionId) => {
    try {
      await sessionService.deleteSession(sessionId)
      
      // Update state to remove the session
      dispatch({ type: ACTIONS.DELETE_SESSION, payload: sessionId })
      
      // If we deleted the current session, create a new one
      if (state.currentSessionId === sessionId) {
        await createNewSession()
      }
    } catch (error) {
      console.error('Failed to delete session:', error)
      dispatch({ type: ACTIONS.SET_ERROR, payload: 'Failed to delete chat session' })
    }
  }

  const deleteAllSessions = async () => {
    try {
      await sessionService.deleteAllSessions()
      
      // Clear localStorage
      storage.remove('currentSessionId')
      
      // Clear state
      dispatch({ type: ACTIONS.CLEAR_ALL_SESSIONS })
      
      // Create a new session
      await createNewSession()
    } catch (error) {
      console.error('Failed to delete all sessions:', error)
      dispatch({ type: ACTIONS.SET_ERROR, payload: 'Failed to delete chat history' })
    }
  }

  const value = {
    ...state,
    sendMessage,
    sendMessageWithStreaming,
    createNewSession,
    switchToSession,
    loadAllSessions,
    deleteSession,
    deleteAllSessions,
    toggleTheme,
    clearError
  }

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  )
}

// Custom hook to use chat context
export const useChat = () => {
  const context = useContext(ChatContext)
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider')
  }
  return context
}