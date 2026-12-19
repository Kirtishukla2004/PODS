import { useRef, useState } from 'react'
import { Bot, Send, Sparkles } from 'lucide-react'
import { answerFromOrder } from '../../domain/assistant.js'

const WELCOME_MESSAGE = 'Ask me anything about this purchase order. I can help find line items, delivery details, payment terms, and contacts.'

export function OrderAssistant({ order }) {
  const [messages, setMessages] = useState([{ role: 'assistant', text: WELCOME_MESSAGE }])
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)

  function sendMessage(question) {
    const text = (question || input).trim()
    if (!text) return
    setMessages((current) => [...current, { role: 'user', text }, { role: 'assistant', text: answerFromOrder(order, text) }])
    setInput('')
    requestAnimationFrame(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }))
  }

  return (
    <aside className="chat-panel">
      <div className="chat-header"><div className="chat-avatar"><Sparkles size={17} /></div><div><b>Order assistant</b><span><span className="pipeline-dot" />{order.purchase_order.purchase_order_id} context loaded</span></div><span className="beta-pill">BETA</span></div>
      <div className="chat-disclaimer"><Bot size={15} /><span>Preview answers use the selected order’s example data.</span></div>
      <div className="chat-messages">{messages.map((message, index) => <div className={`chat-message ${message.role}`} key={`${index}-${message.role}`}><span className="message-avatar">{message.role === 'assistant' ? <Sparkles size={13} /> : 'AD'}</span><div className="message-bubble">{message.text}</div></div>)}<div ref={bottomRef} /></div>
      <div className="suggestions"><span>TRY ASKING</span><button onClick={() => sendMessage('What items are in this order?')}>What items are in this order?</button><button onClick={() => sendMessage('Where should this be delivered?')}>Where should this be delivered?</button></div>
      <form className="chat-input-row" onSubmit={(event) => { event.preventDefault(); sendMessage() }}><input aria-label="Ask about this purchase order" placeholder="Ask about this purchase order…" value={input} onChange={(event) => setInput(event.target.value)} /><button type="submit" aria-label="Send message" disabled={!input.trim()}><Send size={16} /></button></form>
      <div className="chat-footnote">Assistant API and RAG service are not connected yet.</div>
    </aside>
  )
}
