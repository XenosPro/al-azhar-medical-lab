import { useEffect, useRef, useState } from 'react'
import { useLocalChat } from '../chat/useLocalChat'
import './Chatbot.css'

type Message = {
  role: 'user' | 'assistant'
  content: string
}

const initialMessage: Message = {
  role: 'assistant',
  content:
    'Welcome! This is a local demo. Ask about services, location or booking. Please do not enter personal details.',
}

const suggestions = [
  'What services do you offer?',
  'Where are you located?',
  'How can I book an appointment?',
]

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([initialMessage])
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  const ai = useLocalChat(content => {
    setMessages(current => [...current, { role: 'assistant', content }])
  })

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isOpen, ai.mode, ai.busy])

  function toggleChat() {
    if (isOpen) {
      ai.stop('close')
      setInput('')
      setMessages([initialMessage])
    }
    setIsOpen(!isOpen)
  }

  function sendMessage(text = input) {
    const content = text.trim()
    if (!content || ai.busy) return
    setMessages(current => [
      ...current.slice(-10),
      { role: 'user', content },
    ])
    ai.ask(content)
    setInput('')
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    sendMessage()
  }

  return (
    <div className="lab-chatbot">
      {isOpen && (
        <section
          className="lab-chat-window"
          role="dialog"
          aria-label="Al-Azhar Medical Lab virtual assistant"
        >
          <header className="lab-chat-header">
            <div className="lab-chat-brand">
              <div className="lab-chat-logo" aria-hidden="true">+</div>
              <div>
                <strong>Al-Azhar Assistant</strong>
                <span><i /> Local demo assistant</span>
              </div>
            </div>

            <button
              className="lab-chat-close"
              type="button"
              onClick={toggleChat}
              aria-label="Close chat"
            >
              ×
            </button>
          </header>

          <div className="lab-chat-messages" aria-live="polite">
            <div className="lab-chat-date">HOW CAN WE HELP?</div>

            {messages.map((message, index) => (
              <div
                className={`lab-chat-message ${message.role}`}
                key={`${index}-${message.role}`}
              >
                {message.content}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="lab-chat-suggestions">
                {suggestions.map((suggestion) => (
                  <button
                    type="button"
                    key={suggestion}
                    onClick={() => void sendMessage(suggestion)}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {ai.busy && <div className="lab-chat-message assistant lab-chat-typing">Thinking on this device…</div>}
            <div ref={bottomRef} />
          </div>

          <form className="lab-chat-form" onSubmit={handleSubmit}>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask us a question..."
              aria-label="Your message"
              autoComplete="off"
              spellCheck={false}
              maxLength={4000}
            />
            <button
              type="submit"
              disabled={!input.trim() || ai.busy}
              aria-label="Send message"
            >
              ➤
            </button>
          </form>

          <div className="lab-chat-disclaimer" aria-live="polite">
            {ai.mode === 'standard' && <>
              Scripted replies · Clears on close · <button onClick={ai.confirm}>Try local AI</button>
            </>}
            {ai.mode === 'confirm' && <>
              SmolLM2 from Hugging Face (~170 MB). You may need to download it again if your browser cannot cache it.
              Messages stay on this device and clear on close.
              <br />
              <button onClick={ai.start}>Load local AI</button> · <button onClick={() => ai.stop()}>Cancel</button>
            </>}
            {ai.mode === 'loading' && <>
              <progress aria-label="Model download" max="100" value={ai.progress || undefined} />
              {ai.progress === 100 ? 'Starting AI' : ai.progress ? `Model ${ai.progress}%` : 'Loading AI'} · Scripted replies ·{' '}
              <button onClick={() => ai.stop()}>Cancel</button>
            </>}
            {ai.mode === 'ready' && <>
              Local AI · Clears on close · <button onClick={() => ai.stop()}>Use scripted replies</button>
            </>}
            {ai.mode === 'failed' && <>
              AI unavailable · Scripted replies active · <button onClick={ai.confirm}>Retry</button>
            </>}
          </div>
        </section>
      )}

      <button
        type="button"
        className={`lab-chat-launcher ${isOpen ? 'is-open' : ''}`}
        onClick={toggleChat}
        aria-label={isOpen ? 'Close assistant' : 'Open assistant'}
        aria-expanded={isOpen}
      >
        {isOpen ? '×' : <><span className="lab-chat-launcher-icon">+</span><span className="lab-chat-launcher-label">Ask us</span></>}
      </button>
    </div>
  )
}
