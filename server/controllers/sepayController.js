import { badRequest, send, serverError, unauthorized, readJsonBody } from '../utils/response.js'
import { publishOrdersChanged } from '../services/orderEvents.js'
import { handleSePayPayment, isAuthorizedSePayRequest } from '../services/sepayService.js'

export async function receiveWebhook(req, res) {
  if (!process.env.SEPAY_WEBHOOK_SECRET?.trim()) {
    serverError(res, { success: false, message: 'Webhook SePay chưa được cấu hình.' })
    return
  }
  if (!isAuthorizedSePayRequest(req.headers.authorization)) {
    unauthorized(res, { success: false, message: 'API Key SePay không hợp lệ.' })
    return
  }

  let body
  try {
    body = await readJsonBody(req)
  } catch {
    badRequest(res, { success: false, message: 'JSON webhook không hợp lệ.' })
    return
  }

  try {
    const result = await handleSePayPayment(body)
    if (result.payload.processed) publishOrdersChanged('payment-confirmed', result.payload.orderId)
    send(res, result.status, result.payload)
  } catch (error) {
    console.error('SePay webhook failed:', error)
    serverError(res, { success: false, message: 'Không thể xử lý giao dịch SePay.' })
  }
}
