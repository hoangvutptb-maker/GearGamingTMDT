import * as service from '../services/ticketService.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { badRequest, send, serverError, success, readJsonBody } from '../utils/response.js'
export async function list(req, res) { try { if (!(await authenticate(req, res))) return; success(res, { tickets: await service.listTickets(req.user) }) } catch (error) { console.error(error); serverError(res, { message: 'Không thể tải ticket.' }) } }
export async function create(req, res) { if (!(await authenticate(req, res))) return; let body; try { body = await readJsonBody(req) } catch { return badRequest(res, { message: 'Dữ liệu không hợp lệ.' }) } const result = await service.createTicket(req.user, body); send(res, result.status, result.payload) }
export async function update(req, res, id) { if (!(await authenticate(req, res))) return; let body; try { body = await readJsonBody(req) } catch { return badRequest(res, { message: 'Dữ liệu không hợp lệ.' }) } const result = await service.updateTicket(req.user, id, body); send(res, result.status, result.payload) }
