import { randomUUID } from 'node:crypto'
import { loadDb, saveDb } from '../database.js'
import { getTrimmedString } from '../utils/validators.js'

export async function listTickets(user) {
  const data = await loadDb()
  const tickets = ['admin', 'staff'].includes(user.role) ? data.tickets : data.tickets.filter((item) => item.userId === user.id)
  return [...tickets].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
}
export async function createTicket(user, body) {
  const subject = getTrimmedString(body.subject).replace(/\s+/g, ' ')
  const message = getTrimmedString(body.message)
  if (subject.length < 3 || message.length < 5) return { status: 400, payload: { message: 'Vui lòng nhập tiêu đề và nội dung hỗ trợ rõ ràng.' } }
  const data = await loadDb(); const now = new Date().toISOString()
  const ticket = { id: randomUUID(), code: `TK${Date.now().toString().slice(-8)}`, userId: user.id, customer: user.fullname, email: user.email, phone: user.phone, subject, messages: [{ senderId: user.id, senderRole: 'customer', senderName: user.fullname, content: message, createdAt: now }], status: 'open', createdAt: now, updatedAt: now }
  data.tickets.push(ticket); await saveDb(data); return { status: 201, payload: { ticket } }
}
export async function updateTicket(user, id, body) {
  const data = await loadDb(); const index = data.tickets.findIndex((item) => item.id === id)
  if (index < 0) return { status: 404, payload: { message: 'Không tìm thấy ticket.' } }
  const ticket = data.tickets[index]; const manager = ['admin', 'staff'].includes(user.role)
  if (!manager && ticket.userId !== user.id) return { status: 403, payload: { message: 'Bạn không có quyền xử lý ticket này.' } }
  const content = getTrimmedString(body.message)
  if (content) ticket.messages.push({ senderId: user.id, senderRole: user.role, senderName: user.fullname, content, createdAt: new Date().toISOString() })
  if (manager && ['open', 'processing', 'resolved'].includes(body.status)) ticket.status = body.status
  ticket.updatedAt = new Date().toISOString(); data.tickets[index] = ticket; await saveDb(data)
  return { status: 200, payload: { ticket } }
}
