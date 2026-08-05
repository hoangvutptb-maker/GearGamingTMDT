import { randomUUID } from 'node:crypto'
import { loadDb, saveDb } from '../database.js'
import { getTrimmedString } from '../utils/validators.js'

function normalize(body) {
  const code = getTrimmedString(body.code).toUpperCase().replace(/\s+/g, '')
  const type = body.type === 'fixed' ? 'fixed' : 'percent'
  const value = Number(body.value)
  const minOrder = Math.max(0, Number(body.minOrder) || 0)
  const maxDiscount = Math.max(0, Number(body.maxDiscount) || 0)
  const usageLimit = Math.max(1, Number(body.usageLimit) || 1)
  if (!/^[A-Z0-9_-]{3,24}$/.test(code)) return { message: 'Mã voucher cần 3-24 ký tự chữ hoặc số.' }
  if (!Number.isFinite(value) || value <= 0 || (type === 'percent' && value > 100)) return { message: 'Giá trị voucher không hợp lệ.' }
  return { voucher: { code, type, value, minOrder, maxDiscount, usageLimit, startAt: getTrimmedString(body.startAt), endAt: getTrimmedString(body.endAt), active: body.active !== false } }
}

export async function listVouchers() { return (await loadDb()).vouchers }

export function calculateVoucher(vouchers, rawCode, subtotal) {
  const code = getTrimmedString(rawCode).toUpperCase().replace(/\s+/g, '')
  if (!code) return { status: 400, payload: { message: 'Vui lòng nhập mã voucher.' } }
  const voucher = vouchers.find((item) => item.code === code)
  if (!voucher || !voucher.active) return { status: 404, payload: { message: 'Mã voucher không tồn tại hoặc đã ngừng áp dụng.' } }
  const now = Date.now()
  if (voucher.startAt && Date.parse(voucher.startAt) > now) return { status: 400, payload: { message: 'Mã voucher chưa đến thời gian áp dụng.' } }
  if (voucher.endAt && Date.parse(voucher.endAt) < now) return { status: 400, payload: { message: 'Mã voucher đã hết hạn.' } }
  if (Number(voucher.used || 0) >= Number(voucher.usageLimit || 0)) return { status: 400, payload: { message: 'Mã voucher đã hết lượt sử dụng.' } }
  if (!Number.isSafeInteger(subtotal) || subtotal < Number(voucher.minOrder || 0)) return { status: 400, payload: { message: `Đơn hàng cần tối thiểu ${Number(voucher.minOrder || 0).toLocaleString('vi-VN')}đ để dùng mã này.` } }
  let discount = voucher.type === 'fixed' ? Math.floor(Number(voucher.value)) : Math.floor(subtotal * Number(voucher.value) / 100)
  if (Number(voucher.maxDiscount) > 0) discount = Math.min(discount, Number(voucher.maxDiscount))
  discount = Math.max(0, Math.min(discount, subtotal))
  return { status: 200, payload: { voucher: { id: voucher.id, code: voucher.code, type: voucher.type, value: Number(voucher.value) }, subtotal, discount, total: subtotal - discount } }
}

export async function applyVoucher(code, subtotal) {
  return calculateVoucher((await loadDb()).vouchers, code, Number(subtotal))
}
export async function createVoucher(body) {
  const validation = normalize(body); if (validation.message) return { status: 400, payload: { message: validation.message } }
  const data = await loadDb()
  if (data.vouchers.some((item) => item.code === validation.voucher.code)) return { status: 409, payload: { message: 'Mã voucher đã tồn tại.' } }
  const voucher = { id: randomUUID(), ...validation.voucher, used: 0, createdAt: new Date().toISOString() }
  data.vouchers.push(voucher); await saveDb(data)
  return { status: 201, payload: { voucher } }
}
export async function updateVoucher(id, body) {
  const validation = normalize(body); if (validation.message) return { status: 400, payload: { message: validation.message } }
  const data = await loadDb(); const index = data.vouchers.findIndex((item) => item.id === id)
  if (index < 0) return { status: 404, payload: { message: 'Không tìm thấy voucher.' } }
  if (data.vouchers.some((item) => item.id !== id && item.code === validation.voucher.code)) return { status: 409, payload: { message: 'Mã voucher đã tồn tại.' } }
  data.vouchers[index] = { ...data.vouchers[index], ...validation.voucher }
  await saveDb(data); return { status: 200, payload: { voucher: data.vouchers[index] } }
}
export async function deleteVoucher(id) {
  const data = await loadDb(); const index = data.vouchers.findIndex((item) => item.id === id)
  if (index < 0) return { status: 404, payload: { message: 'Không tìm thấy voucher.' } }
  data.vouchers.splice(index, 1); await saveDb(data); return { status: 200, payload: { ok: true } }
}
