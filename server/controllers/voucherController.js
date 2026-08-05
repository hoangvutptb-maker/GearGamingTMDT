import * as service from '../services/voucherService.js'
import { authenticate, requireAdminOrStaff } from '../middleware/authMiddleware.js'
import { badRequest, send, serverError, success, readJsonBody } from '../utils/response.js'
const authorize = async (req, res) => await authenticate(req, res) && requireAdminOrStaff(req, res)
export async function list(req, res) { try { if (!(await authorize(req, res))) return; success(res, { vouchers: await service.listVouchers() }) } catch (error) { console.error(error); serverError(res, { message: 'Không thể tải voucher.' }) } }
export async function apply(req, res) { if (!(await authenticate(req, res))) return; let body; try { body = await readJsonBody(req) } catch { return badRequest(res, { message: 'Dữ liệu không hợp lệ.' }) } const result = await service.applyVoucher(body.code, Number(body.subtotal)); send(res, result.status, result.payload) }
export async function create(req, res) { if (!(await authorize(req, res))) return; let body; try { body = await readJsonBody(req) } catch { return badRequest(res, { message: 'Dữ liệu không hợp lệ.' }) } const result = await service.createVoucher(body); send(res, result.status, result.payload) }
export async function update(req, res, id) { if (!(await authorize(req, res))) return; let body; try { body = await readJsonBody(req) } catch { return badRequest(res, { message: 'Dữ liệu không hợp lệ.' }) } const result = await service.updateVoucher(id, body); send(res, result.status, result.payload) }
export async function remove(req, res, id) { if (!(await authorize(req, res))) return; const result = await service.deleteVoucher(id); send(res, result.status, result.payload) }
