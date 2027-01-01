import { useEffect, useRef, useState } from 'react'
import './Chatbot.css'

type Message = {
  role: 'user' | 'assistant'
  content: string
}

function replyTo(question: string) {
  if (/book|appointment|visit/i.test(question))
    return 'Choose Book Appointment, select a service and time, then try a demo booking. No request goes to the lab.'
  if (/location|located|address|where/i.test(question))
    return 'The laboratory is on Rue Frères Saadoun in Cherchell, Algeria.'
  if (/service|test|offer/i.test(question))
    return 'The demo includes blood tests, urine tests and routine laboratory tests.'
  if (/hours|open/i.test(question)) return 'Check with the laboratory directly for current opening hours.'
  return 'I can explain the demo, services, location and booking steps. Please keep personal and medical details private.'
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

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isOpen])

  function toggleChat() {
    if (isOpen) {
      setInput('')
      setMessages([initialMessage])
    }
    setIsOpen(!isOpen)
  }

  function sendMessage(text = input) {
    const content = text.trim()
    if (!content) return
    setMessages(current => [
      ...current.slice(-10),
      { role: 'user', content },
      { role: 'assistant', content: replyTo(content) },
    ])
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

            <div ref={bottomRef} />
          </div>

          <form className="lab-chat-form" onSubmit={handleSubmit}>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask us a question..."
              aria-label="Your message"
              maxLength={4000}
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
            >
              ➤
            </button>
          </form>

          <p className="lab-chat-disclaimer">
            Scripted replies only. Closing the chat clears messages.
          </p>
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
