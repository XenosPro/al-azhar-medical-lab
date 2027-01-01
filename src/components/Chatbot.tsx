import { useEffect, useRef, useState } from 'react'
import { useLocalChat } from '../chat/useLocalChat'
import { copy } from '../chat/copy'
import './Chatbot.css'

type Message = {
  role: 'user' | 'assistant'
  content: string
}

const locale = navigator.language.split('-')[0]
const initial = locale === 'fr' || locale === 'ar' ? locale : 'en'
const initialMessage: Message = { role: 'assistant', content: copy[initial].welcome }

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([initialMessage])
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  const ai = useLocalChat(content => {
    setMessages(current => [...current, { role: 'assistant', content }])
  }, initial)
  const t = copy[ai.language]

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
          lang={ai.language}
          aria-label="Al-Azhar Medical Lab virtual assistant"
        >
          <header className="lab-chat-header">
            <div className="lab-chat-brand">
              <div className="lab-chat-logo" aria-hidden="true">+</div>
              <div>
                <strong>Al-Azhar Assistant</strong>
                <span><i /> {t.assistant}</span>
              </div>
            </div>

            <button
              className="lab-chat-close"
              type="button"
              onClick={toggleChat}
              aria-label={t.close}
            >
              ×
            </button>
          </header>

          <div className="lab-chat-messages" aria-live="polite">
            <div className="lab-chat-date">{t.help}</div>

            {messages.map((message, index) => (
              <div
                className={`lab-chat-message ${message.role}`}
                dir="auto"
                key={`${index}-${message.role}`}
              >
                {message.content}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="lab-chat-suggestions">
                {t.suggestions.map((suggestion) => (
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

            {ai.busy && <div className="lab-chat-message assistant lab-chat-typing">{t.thinking}</div>}
            <div ref={bottomRef} />
          </div>

          <form className="lab-chat-form" onSubmit={handleSubmit}>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              dir="auto"
              placeholder={t.placeholder}
              aria-label={t.message}
              autoComplete="off"
              spellCheck={false}
              maxLength={4000}
            />
            <button
              type="submit"
              disabled={!input.trim() || ai.busy}
              aria-label={t.send}
            >
              ➤
            </button>
          </form>

          <div className="lab-chat-disclaimer" dir={ai.language === 'ar' ? 'rtl' : 'ltr'} aria-live="polite">
            {ai.mode === 'standard' && <>
              {t.standard} · {t.clear} · <button onClick={ai.confirm}>{t.try}</button>
            </>}
            {ai.mode === 'confirm' && <>
              {t.notice}
              <br />
              <button onClick={ai.start}>{t.load}</button> · <button onClick={() => ai.stop()}>{t.cancel}</button>
            </>}
            {ai.mode === 'loading' && <>
              <progress aria-label={t.download} max="100" value={ai.progress || undefined} />
              {ai.progress === 100 ? t.starting : ai.progress ? `${ai.progress}%` : t.loading} · {t.standard} ·{' '}
              <button onClick={() => ai.stop()}>{t.cancel}</button>
            </>}
            {ai.mode === 'ready' && <>
              {t.active} · {t.clear} · <button onClick={() => ai.stop()}>{t.stop}</button>
            </>}
            {ai.mode === 'failed' && <>
              {t.error} · {t.standard} · <button onClick={ai.confirm}>{t.retry}</button>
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
