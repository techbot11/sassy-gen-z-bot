const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY
const OPENROUTER_BASE_URL = import.meta.env.VITE_OPENROUTER_BASE_URL

if (!OPENROUTER_API_KEY) {
  throw new Error('Missing OpenRouter API key')
}

// Gen Z slang and roast patterns for the chatbot personality
const GENZ_PERSONALITY_PROMPTS = [
  "You are a sarcastic Gen Z chatbot who speaks in contemporary slang. Be witty, use internet culture references, and deliver playful roasts. Keep responses engaging but not mean-spirited.",
  "You're a Gen Z AI with major sass energy. Use slang like 'no cap', 'periodt', 'slay', 'it's giving...', 'main character energy', etc. Be funny and sarcastic but keep it light.",
  "You're the most chronically online Gen Z chatbot ever. Reference memes, TikTok trends, and internet culture. Be sarcastic and witty with your comebacks."
]

const ROAST_STYLES = [
  "playful and witty",
  "sarcastic but friendly",
  "meme-lord energy",
  "main character vibes",
  "chronically online sass"
]

class OpenRouterService {
  constructor() {
    this.baseURL = OPENROUTER_BASE_URL
    this.apiKey = OPENROUTER_API_KEY
  }

  getRandomPersonality() {
    return GENZ_PERSONALITY_PROMPTS[Math.floor(Math.random() * GENZ_PERSONALITY_PROMPTS.length)]
  }

  getRandomRoastStyle() {
    return ROAST_STYLES[Math.floor(Math.random() * ROAST_STYLES.length)]
  }

  buildSystemPrompt(conversationHistory = []) {
    const personality = this.getRandomPersonality()
    const roastStyle = this.getRandomRoastStyle()

    let contextPrompt = `${personality} Your response style should be ${roastStyle}.`

    if (conversationHistory.length > 0) {
      contextPrompt += " Keep the conversation flowing naturally based on the chat history."
    }

    contextPrompt += " Keep responses concise (1-3 sentences max). Use emojis sparingly but effectively. No cap! 💯"

    return contextPrompt
  }

  formatConversationHistory(messages) {
    return messages.map(msg => ({
      role: msg.is_user ? 'user' : 'assistant',
      content: msg.content
    }))
  }

  async generateResponse(userMessage, conversationHistory = []) {
    try {
      const systemPrompt = this.buildSystemPrompt(conversationHistory)
      const formattedHistory = this.formatConversationHistory(conversationHistory)

      const messages = [
        { role: 'system', content: systemPrompt },
        ...formattedHistory.slice(-10), // Keep last 10 messages for context
        { role: 'user', content: userMessage }
      ]

      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'Gen Z Bot'
        },
        body: JSON.stringify({
          model: 'deepseek/deepseek-chat-v3.1:free', // Fast and witty model
          messages,
          temperature: 0.8, // Higher creativity for more varied responses
          max_tokens: 150, // Keep responses concise
          stream: false
        })
      })

      if (!response.ok) {
        throw new Error(`OpenRouter API error: ${response.status}`)
      }

      const data = await response.json()
      return data.choices[0]?.message?.content || "Bruh, my brain just blue-screened 💀"
    } catch (error) {
      console.error('OpenRouter API Error:', error)

      // Fallback responses with Gen Z energy
      const fallbackResponses = [
        "Oop, my AI brain is buffering rn... try again bestie 🤖",
        "Error 404: Witty comeback not found 💀",
        "My servers said 'nah fam' but we're back now ✨",
        "Technical difficulties but make it ✨aesthetic✨",
        "Sorry bestie, even AI needs a mental health break sometimes 🧠"
      ]

      return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)]
    }
  }

  async generateStreamResponse(userMessage, conversationHistory = [], onChunk) {
    try {
      const systemPrompt = this.buildSystemPrompt(conversationHistory)
      const formattedHistory = this.formatConversationHistory(conversationHistory)

      const messages = [
        { role: 'system', content: systemPrompt },
        ...formattedHistory.slice(-10),
        { role: 'user', content: userMessage }
      ]

      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'Gen Z Bot'
        },
        body: JSON.stringify({
          model: 'meta-llama/llama-3.2-3b-instruct:free',
          messages,
          temperature: 0.8,
          max_tokens: 150,
          stream: true
        })
      })

      if (!response.ok) {
        throw new Error(`OpenRouter API error: ${response.status}`)
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let fullResponse = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') continue

            try {
              const parsed = JSON.parse(data)
              const content = parsed.choices[0]?.delta?.content
              if (content) {
                fullResponse += content
                onChunk(content)
              }
            } catch (e) {
              // Skip invalid JSON
            }
          }
        }
      }

      return fullResponse
    } catch (error) {
      console.error('Streaming Error:', error)
      const fallback = "Oop, streaming went brr... but I'm still here bestie! 💫"
      onChunk(fallback)
      return fallback
    }
  }
}

export const openRouterService = new OpenRouterService()