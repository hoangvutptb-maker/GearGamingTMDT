import { timingSafeEqual } from 'node:crypto'
import { loadDb, saveDb } from '../database.js'

let processingQueue = Promise.resolve()

function normalized(value) {
  return String(value ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
}

function safeEqual(left, right) {
  const leftBuffer = Buffer.from(String(left))
  const rightBuffer = Buffer.from(String(right))
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer)
}

export function isAuthorizedSePayRequest(authorizationHeader) {
  const secret = String(process.env.SEPAY_WEBHOOK_SECRET || '').trim()
  if (!secret) return false
  const match = String(authorizationHeader || '').match(/^Apikey\s+(.+)$/i)
  return Boolean(match && safeEqual(match[1].trim(), secret))
}

export function validateSePayPayload(body) {
  const transactionId = String(body?.id ?? '').trim()
  const amount = Number(body?.transferAmount)
  if (!transactionId || body?.transferType !== 'in' || !Number.isSafeInteger(amount) || amount <= 0) return null
  return { transactionId, amount }
}

function transactionContainsPaymentCode(body, transferContent) {
  const expected = normalized(transferContent)
  if (!expected) return false
  return [body.code, body.content, body.description].some((value) => normalized(value).includes(expected))
}

async function processPayment(body) {
  const transaction = validateSePayPayload(body)
  if (!transaction) return { status: 400, payload: { success: false, message: 'Dữ liệu giao dịch SePay không hợp lệ.' } }

  const data = await loadDb()
  const duplicate = data.orders.find((order) => String(order.payment?.transactionId || '') === transaction.transactionId)
  if (duplicate) return { status: 200, payload: { success: true, duplicate: true, orderId: duplicate.id } }

  const matches = data.orders.filter((order) => (
    order.paymentMethod === 'bank'
    && order.payment?.configured
    && transactionContainsPaymentCode(body, order.payment.transferContent)
  ))
  if (matches.length !== 1) {
    return { status: 200, payload: { success: true, processed: false, reason: matches.length ? 'ambiguous_order' : 'order_not_found' } }
  }

  const order = matches[0]
  if (order.status === 'cancelled') {
    return { status: 200, payload: { success: true, processed: false, reason: 'order_cancelled', orderId: order.id } }
  }
  if (transaction.amount !== Number(order.total)) {
    return { status: 200, payload: { success: true, processed: false, reason: 'amount_mismatch', orderId: order.id } }
  }

  const paidAt = new Date().toISOString()
  order.payment = {
    ...order.payment,
    status: 'paid',
    paidAt,
    transactionId: transaction.transactionId,
    referenceCode: String(body.referenceCode || ''),
    transferAmount: transaction.amount,
    gateway: String(body.gateway || ''),
  }
  if (order.status === 'pending') order.status = 'processing'
  await saveDb(data)
  return { status: 200, payload: { success: true, processed: true, orderId: order.id } }
}

export function handleSePayPayment(body) {
  const task = processingQueue.then(() => processPayment(body))
  processingQueue = task.catch(() => {})
  return task
}
