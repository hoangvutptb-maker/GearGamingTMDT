import * as service from '../services/orderService.js'
import { authenticate, requireAdminOrStaff } from '../middleware/authMiddleware.js'
import { send, success, badRequest, serverError, readJsonBody } from '../utils/response.js'
import { publishOrdersChanged, subscribeToOrdersChanged } from '../services/orderEvents.js'

export async function createOrder(req, res) {
  if (!(await authenticate(req, res))) return
  let body
  try { body = await readJsonBody(req) } catch { badRequest(res, { message: 'Dữ liệu đơn hàng không hợp lệ.' }); return }
  try { const result = await service.createOrder(req.user, body); if (result.status === 201) publishOrdersChanged('created', result.payload.order?.id); send(res, result.status, result.payload) }
  catch (error) { console.error('Create order failed:', error); serverError(res, { message: 'Không thể tạo đơn hàng lúc này.' }) }
}

export async function updateOrderStatus(req, res, id) {
  if (!(await authenticate(req, res)) || !requireAdminOrStaff(req, res)) return
  let body
  try { body = await readJsonBody(req) } catch { badRequest(res, { message: 'Dữ liệu trạng thái đơn hàng không hợp lệ.' }); return }
  try { const result = await service.updateOrderStatus(id, body.status); if (result.status === 200) publishOrdersChanged('status-updated', id); send(res, result.status, result.payload) }
  catch (error) { console.error('Update order status failed:', error); serverError(res, { message: 'Không thể cập nhật trạng thái đơn hàng lúc này.' }) }
}

export async function cancelOrder(req, res, id) {
  if (!(await authenticate(req, res))) return
  try { const result = await service.cancelOrder(req.user, id); if (result.status === 200) publishOrdersChanged(result.payload.cancellation === 'requested' ? 'cancel-requested' : 'cancelled', id); send(res, result.status, result.payload) }
  catch (error) { console.error('Cancel order failed:', error); serverError(res, { message: 'Không thể xử lý yêu cầu hủy đơn lúc này.' }) }
}

export async function resolveCancelRequest(req, res, id) {
  if (!(await authenticate(req, res)) || !requireAdminOrStaff(req, res)) return
  let body
  try { body = await readJsonBody(req) } catch { badRequest(res, { message: 'Dữ liệu xác nhận hủy không hợp lệ.' }); return }
  try { const result = await service.resolveCancelRequest(id, body.decision); if (result.status === 200) publishOrdersChanged('cancel-resolved', id); send(res, result.status, result.payload) }
  catch (error) { console.error('Resolve cancellation failed:', error); serverError(res, { message: 'Không thể xử lý yêu cầu hủy đơn lúc này.' }) }
}

export async function getOrders(req, res) {
  try {
    if (!(await authenticate(req, res))) return
    const manager = req.user.role === 'admin' || req.user.role === 'staff'
    if (manager && !requireAdminOrStaff(req, res)) return
    success(res, { orders: await service.getOrders(req.user) })
  } catch (error) { console.error('Get orders failed:', error); serverError(res, { message: 'Không thể tải đơn hàng lúc này.' }) }
}

export async function streamOrderUpdates(req, res) {
  if (!(await authenticate(req, res)) || !requireAdminOrStaff(req, res)) return

  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'Access-Control-Allow-Origin': '*',
    'X-Accel-Buffering': 'no',
  })
  res.write(`event: connected\ndata: ${JSON.stringify({ connected: true })}\n\n`)

  const sendUpdate = (event) => {
    if (!res.writableEnded) res.write(`event: orders-changed\ndata: ${JSON.stringify(event)}\n\n`)
  }
  const unsubscribe = subscribeToOrdersChanged(sendUpdate)
  const heartbeat = setInterval(() => {
    if (!res.writableEnded) res.write(': heartbeat\n\n')
  }, 20000)

  req.on('close', () => {
    clearInterval(heartbeat)
    unsubscribe()
    if (!res.writableEnded) res.end()
  })
}
