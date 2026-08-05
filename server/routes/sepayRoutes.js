import { receiveWebhook } from '../controllers/sepayController.js'

export async function sepayRoutes(req, res, url) {
  if (url.pathname !== '/api/sepay/webhook' || req.method !== 'POST') return false
  await receiveWebhook(req, res)
  return true
}
