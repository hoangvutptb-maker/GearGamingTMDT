import * as controller from '../controllers/ticketController.js'
export async function ticketRoutes(req, res, url) {
  if (url.pathname === '/api/tickets' && req.method === 'GET') await controller.list(req, res)
  else if (url.pathname === '/api/tickets' && req.method === 'POST') await controller.create(req, res)
  else { const match = url.pathname.match(/^\/api\/tickets\/([^/]+)$/); if (!match || req.method !== 'PUT') return false; await controller.update(req, res, match[1]) }
  return true
}
