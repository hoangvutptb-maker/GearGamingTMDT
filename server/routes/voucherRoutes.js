import * as controller from '../controllers/voucherController.js'
export async function voucherRoutes(req, res, url) {
  if (url.pathname === '/api/vouchers/apply' && req.method === 'POST') await controller.apply(req, res)
  else if (url.pathname === '/api/vouchers' && req.method === 'GET') await controller.list(req, res)
  else if (url.pathname === '/api/vouchers' && req.method === 'POST') await controller.create(req, res)
  else { const match = url.pathname.match(/^\/api\/vouchers\/([^/]+)$/); if (!match) return false; if (req.method === 'PUT') await controller.update(req, res, match[1]); else if (req.method === 'DELETE') await controller.remove(req, res, match[1]); else return false }
  return true
}
