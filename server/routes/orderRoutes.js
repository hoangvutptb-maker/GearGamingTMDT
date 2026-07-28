import * as controller from '../controllers/orderController.js'

export async function orderRoutes(req, res, url) {
  if (url.pathname === '/api/orders') {
    if (req.method === 'GET') await controller.getOrders(req, res)
    else if (req.method === 'POST') await controller.createOrder(req, res)
    else return false
    return true
  }

  const statusMatch = url.pathname.match(/^\/api\/orders\/([^/]+)\/status$/)
  if (req.method === 'PUT' && statusMatch) {
    await controller.updateOrderStatus(req, res, statusMatch[1])
    return true
  }

  return false
}
