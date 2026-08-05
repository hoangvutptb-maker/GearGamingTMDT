import { useEffect, useState } from 'react'
import { getTickets, updateTicket } from './lib/api'

export default function ManageTickets() {
  const [tickets, setTickets] = useState([]); const [selected, setSelected] = useState(null); const [reply, setReply] = useState('')
  const load = async () => { const items = await getTickets(); setTickets(items); setSelected((current) => current ? items.find((item) => item.id === current.id) || null : current) }
  useEffect(() => { void Promise.resolve().then(load); const timer = setInterval(load, 5000); return () => clearInterval(timer) }, [])
  const send = async (event) => { event.preventDefault(); await updateTicket(selected.id, { message: reply, status: 'processing' }); setReply(''); await load() }
  return <div className="admin-feature-page"><div className="feature-page-head"><div><h2>Ticket hỗ trợ</h2><p>Tiếp nhận và phản hồi yêu cầu của khách hàng.</p></div><span>{tickets.filter((item) => item.status !== 'resolved').length} đang chờ</span></div>
    <div className="ticket-layout"><div className="ticket-list">{tickets.map((ticket) => <button key={ticket.id} className={selected?.id === ticket.id ? 'active' : ''} onClick={() => setSelected(ticket)}><strong>{ticket.code} · {ticket.subject}</strong><span>{ticket.customer} · {ticket.status}</span></button>)}</div>
      <div className="ticket-detail">{selected ? <><header><div><h3>{selected.subject}</h3><span>{selected.customer} · {selected.phone || selected.email}</span></div><select value={selected.status} onChange={async (e) => { await updateTicket(selected.id, { status: e.target.value }); await load() }}><option value="open">Mới</option><option value="processing">Đang xử lý</option><option value="resolved">Đã giải quyết</option></select></header><div className="ticket-messages">{selected.messages.map((message, index) => <div key={`${message.createdAt}-${index}`} className={message.senderRole === 'customer' ? 'customer-message' : 'staff-message'}><strong>{message.senderName}</strong><p>{message.content}</p><small>{new Date(message.createdAt).toLocaleString('vi-VN')}</small></div>)}</div><form onSubmit={send}><textarea required value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Nhập phản hồi..." /><button>Gửi phản hồi</button></form></> : <div className="ticket-empty">Chọn một ticket để xử lý.</div>}</div>
    </div></div>
}
