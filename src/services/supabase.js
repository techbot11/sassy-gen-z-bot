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