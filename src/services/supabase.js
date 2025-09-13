import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database table schemas
export const TABLES = {
  SESSIONS: 'chat_sessions',
  MESSAGES: 'chat_messages'
}

// Session management functions
export const sessionService = {
  async createSession(sessionId) {
    const { data, error } = await supabase
      .from(TABLES.SESSIONS)
      .insert({
        id: sessionId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async getSession(sessionId) {
    const { data, error } = await supabase
      .from(TABLES.SESSIONS)
      .select('*')
      .eq('id', sessionId)
      .single()
    
    if (error && error.code !== 'PGRST116') throw error
    return data
  },

  async updateSession(sessionId) {
    const { data, error } = await supabase
      .from(TABLES.SESSIONS)
      .update({ updated_at: new Date().toISOString() })
      .eq('id', sessionId)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async getAllSessions() {
    const { data, error } = await supabase
      .from(TABLES.SESSIONS)
      .select('*')
      .order('updated_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async deleteSession(sessionId) {
    // First delete all messages from the session
    const { error: messagesError } = await supabase
      .from(TABLES.MESSAGES)
      .delete()
      .eq('session_id', sessionId)
    
    if (messagesError) throw messagesError
    
    // Then delete the session
    const { error: sessionError } = await supabase
      .from(TABLES.SESSIONS)
      .delete()
      .eq('id', sessionId)
    
    if (sessionError) throw sessionError
  },

  async deleteAllSessions() {
    // First delete all messages from all sessions
    const { error: messagesError } = await supabase
      .from(TABLES.MESSAGES)
      .delete()
      .gte('created_at', '1970-01-01') // Delete all rows by using a condition that matches all
    
    if (messagesError) throw messagesError
    
    // Then delete all sessions
    const { error: sessionsError } = await supabase
      .from(TABLES.SESSIONS)
      .delete()
      .gte('created_at', '1970-01-01') // Delete all rows by using a condition that matches all
    
    if (sessionsError) throw sessionsError
  }
}

// Message management functions
export const messageService = {
  async saveMessage(sessionId, message, isUser = true) {
    const { data, error } = await supabase
      .from(TABLES.MESSAGES)
      .insert({
        session_id: sessionId,
        content: message,
        is_user: isUser,
        created_at: new Date().toISOString()
      })
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async getMessages(sessionId) {
    const { data, error } = await supabase
      .from(TABLES.MESSAGES)
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })
    
    if (error) throw error
    return data || []
  },

  async deleteMessages(sessionId) {
    const { error } = await supabase
      .from(TABLES.MESSAGES)
      .delete()
      .eq('session_id', sessionId)
    
    if (error) throw error
  }
}